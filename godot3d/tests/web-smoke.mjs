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

const errors = [];
async function verifyGame(page, label) {
  page.on('pageerror', (error) => errors.push(label + ' pageerror: ' + error.message));
  page.on('console', (message) => { if (message.type() === 'error' || message.type() === 'warning') errors.push(label + ' console.' + message.type() + ': ' + message.text()); });
  page.on('requestfailed', (request) => errors.push(label + ' requestfailed: ' + request.url() + ' — ' + request.failure()?.errorText));
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  try {
    await page.waitForFunction(() => !document.getElementById('status'), null, { polling: 100, timeout: 30000 });
  } catch (error) {
    const diagnostic = await page.evaluate(() => ({
      title: document.title,
      status: document.getElementById('status')?.innerText || null,
      statusHtml: document.getElementById('status')?.outerHTML?.slice(0, 1200) || null,
      canvas: (() => { const c = document.querySelector('canvas'); return c ? { width: c.width, height: c.height } : null; })(),
      userAgent: navigator.userAgent,
      viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
    }));
    console.error('TIDEFALL_' + label.toUpperCase() + '_STARTUP_DIAGNOSTIC', JSON.stringify(diagnostic));
    throw error;
  }
  await page.waitForFunction(() => {
    const canvas = document.querySelector('canvas');
    return !!canvas && canvas.width > 0 && canvas.height > 0;
  }, null, { timeout: 20000 });
  await page.waitForTimeout(1500);
  const result = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    let webgl = false;
    try {
      webgl = !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch {}
    return {
      viewport: { width: innerWidth, height: innerHeight },
      canvas: { width: canvas?.width || 0, height: canvas?.height || 0 },
      webgl,
      loadingOverlayRemoved: !document.getElementById('status'),
    };
  });
  console.log('TIDEFALL_' + label.toUpperCase() + '_RESULT', JSON.stringify(result));
  if (!result.loadingOverlayRemoved || !result.webgl || result.canvas.width === 0 || result.canvas.height === 0) {
    throw new Error(label + ' Godot Web runtime failed: ' + JSON.stringify(result));
  }
  return result;
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await verifyGame(desktop, 'desktop');

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  await verifyGame(mobile, 'mobile');

  // Exercise the same two-finger touch zones used by the mobile joystick and camera.
  const cdp = await mobile.context().newCDPSession(mobile);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 72, y: 650, id: 1 }],
  });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: 112, y: 650, id: 1 }],
  });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 320, y: 650, id: 2 }],
  });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: 350, y: 630, id: 2 }],
  });
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  await mobile.waitForTimeout(1000);

  if (errors.length) {
    throw new Error('Browser runtime errors:\n' + errors.join('\n'));
  }
  console.log('TIDEFALL_DESKTOP_MOBILE_SMOKE_PASS');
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
