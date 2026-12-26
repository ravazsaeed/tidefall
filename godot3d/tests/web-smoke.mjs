import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const root = resolve('godot3d/build/web');
if (!existsSync(resolve(root, 'index.html'))) {
  throw new Error('Godot Web export is missing: ' + root);
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
  '.pck': 'application/octet-stream',
  '.png': 'image/png',
};

const server = createServer(async (req, res) => {
  try {
    let pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    if (pathname === '/') pathname = '/index.html';
    const file = resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    const info = await stat(file);
    if (!info.isFile()) {
      res.writeHead(404).end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': mime[extname(file)] || 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': 'no-store',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Resource-Policy': 'same-origin',
    });
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404).end('Not found');
  }
});

await new Promise((resolveListen) => server.listen(4173, '127.0.0.1', resolveListen));

const browser = await chromium.launch({
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--use-angle=swiftshader',
  ],
});

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));
  page.on('requestfailed', (request) => errors.push('requestfailed: ' + request.url() + ' — ' + request.failure()?.errorText));

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => !document.getElementById('status'), null, { timeout: 120000 });
  await page.waitForFunction(() => {
    const canvas = document.querySelector('canvas');
    return !!canvas && canvas.width > 0 && canvas.height > 0;
  }, null, { timeout: 20000 });
  await page.waitForTimeout(3000);

  const result = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    let webgl = false;
    try {
      webgl = !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch {}
    return {
      canvasWidth: canvas?.width || 0,
      canvasHeight: canvas?.height || 0,
      webgl,
      loadingOverlayRemoved: !document.getElementById('status'),
    };
  });

  console.log('TIDEFALL_WEB_SMOKE_RESULT', JSON.stringify(result));
  if (!result.loadingOverlayRemoved || !result.webgl || result.canvasWidth === 0 || result.canvasHeight === 0) {
    throw new Error('Godot Web runtime did not initialize correctly: ' + JSON.stringify(result));
  }
  if (errors.length) {
    throw new Error('Browser runtime errors:\n' + errors.join('\n'));
  }
  console.log('TIDEFALL_WEB_SMOKE_PASS');
} catch (error) {
  console.error(error);
  try {
    const page = browser.contexts()[0]?.pages()[0];
    if (page) await page.screenshot({ path: '/tmp/tidefall-web-smoke-failure.png', fullPage: true });
  } catch {}
  process.exitCode = 1;
} finally {
  await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
