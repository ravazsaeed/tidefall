import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { createDatabase } from "./db.js";

const JSON_LIMIT = 16 * 1024;
const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;
const DEFAULT_STATE = {
  regionId: "starter-island",
  position: { x: 0, y: 0, z: 0 },
  needs: { health: 100, hunger: 100, thirst: 100, stamina: 100 },
  inventory: { items: [], currentWeight: 0 }
};

function sendJson(response, status, payload, corsHeaders) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...corsHeaders
  });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > JSON_LIMIT) {
        reject(Object.assign(new Error("Request body too large"), { status: 413 }));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(Object.assign(new Error("Invalid JSON body"), { status: 400 }));
      }
    });
    request.on("error", reject);
  });
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function createPasswordHash(password, salt = randomBytes(16)) {
  return {
    salt: salt.toString("base64url"),
    hash: scryptSync(password, salt, 64).toString("base64url")
  };
}

function passwordMatches(password, saltText, hashText) {
  const salt = Buffer.from(saltText, "base64url");
  const expected = Buffer.from(hashText, "base64url");
  const actual = scryptSync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function bearerToken(request) {
  const value = request.headers.authorization || "";
  const match = /^Bearer ([A-Za-z0-9_-]{30,})$/.exec(value);
  return match ? match[1] : null;
}

function getSessionUser(db, token) {
  if (!token) return null;
  const tokenHash = hashToken(token);
  const session = db.prepare(
    "SELECT user_id, expires_at_ms FROM sessions WHERE token_hash = ?"
  ).get(tokenHash);
  if (!session) return null;
  if (session.expires_at_ms <= Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }
  return db.prepare("SELECT id, username, created_at_ms FROM users WHERE id = ?")
    .get(session.user_id) || null;
}

function createSession(db, userId, ttlDays) {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  db.prepare(`
    INSERT INTO sessions(token_hash, user_id, expires_at_ms, created_at_ms)
    VALUES (?, ?, ?, ?)
  `).run(hashToken(token), userId, now + ttlDays * 86400000, now);
  return token;
}

export function createApp(options = {}) {
  const db = createDatabase(options.databasePath || process.env.DB_PATH || "./data/tidefall.sqlite");
  const corsOrigin = options.corsOrigin || process.env.CORS_ORIGIN || "*";
  const ttlDays = Number(options.sessionTtlDays || process.env.SESSION_TTL_DAYS || 30);
  const rateLimits = new Map();

  const corsHeaders = {
    "Access-Control-Allow-Origin": corsOrigin,
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Vary": "Origin"
  };

  function rateLimited(key) {
    const now = Date.now();
    const current = rateLimits.get(key);
    if (!current || now - current.startedAt > 60000) {
      rateLimits.set(key, { startedAt: now, count: 1 });
      return false;
    }
    current.count += 1;
    return current.count > 20;
  }

  const server = createServer(async (request, response) => {
    const url = new URL(request.url || "/", "http://localhost");
    const route = url.pathname;
    if (request.method === "OPTIONS") {
      response.writeHead(204, corsHeaders);
      response.end();
      return;
    }

    try {
      if (request.method === "GET" && route === "/health") {
        sendJson(response, 200, { ok: true, service: "tidefall-server", version: "0.1.0" }, corsHeaders);
        return;
      }

      if (request.method === "GET" && route === "/api/v1/world/status") {
        const clock = db.prepare(
          "SELECT region_id, simulated_at_ms FROM region_clock WHERE region_id = 'starter-island'"
        ).get();
        sendJson(response, 200, {
          regionId: clock.region_id,
          serverTimeMs: Date.now(),
          lastSimulatedAtMs: clock.simulated_at_ms,
          simulationEnabled: false
        }, corsHeaders);
        return;
      }

      if (request.method === "POST" && (route === "/api/v1/auth/register" || route === "/api/v1/auth/login")) {
        const ip = request.socket.remoteAddress || "unknown";
        if (rateLimited(ip + route)) {
          sendJson(response, 429, { error: "too_many_requests" }, corsHeaders);
          return;
        }

        const body = await readJson(request);
        const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
        const password = typeof body.password === "string" ? body.password : "";
        if (!USERNAME_PATTERN.test(username)) {
          sendJson(response, 400, { error: "invalid_username", message: "Username must be 3–20 characters: a-z, 0-9, underscore." }, corsHeaders);
          return;
        }
        if (password.length < 10 || password.length > 128) {
          sendJson(response, 400, { error: "invalid_password", message: "Password must be 10–128 characters." }, corsHeaders);
          return;
        }

        let user;
        if (route.endsWith("/register")) {
          const id = randomBytes(16).toString("hex");
          const credentials = createPasswordHash(password);
          const now = Date.now();
          try {
            db.exec("BEGIN IMMEDIATE");
            db.prepare(`
              INSERT INTO users(id, username, password_salt, password_hash, created_at_ms)
              VALUES (?, ?, ?, ?, ?)
            `).run(id, username, credentials.salt, credentials.hash, now);
            db.prepare(`
              INSERT INTO player_state(user_id, revision, state_json, updated_at_ms)
              VALUES (?, 1, ?, ?)
            `).run(id, JSON.stringify(DEFAULT_STATE), now);
            db.exec("COMMIT");
          } catch (error) {
            db.exec("ROLLBACK");
            if (String(error.message).includes("UNIQUE")) {
              sendJson(response, 409, { error: "username_taken" }, corsHeaders);
              return;
            }
            throw error;
          }
          user = { id, username, created_at_ms: now };
        } else {
          user = db.prepare(
            "SELECT id, username, password_salt, password_hash, created_at_ms FROM users WHERE username = ?"
          ).get(username);
          if (!user || !passwordMatches(password, user.password_salt, user.password_hash)) {
            sendJson(response, 401, { error: "invalid_credentials" }, corsHeaders);
            return;
          }
        }

        const token = createSession(db, user.id, ttlDays);
        sendJson(response, route.endsWith("/register") ? 201 : 200, {
          token,
          tokenType: "Bearer",
          expiresInSeconds: ttlDays * 86400,
          player: { id: user.id, username: user.username }
        }, corsHeaders);
        return;
      }

      if (request.method === "POST" && route === "/api/v1/auth/logout") {
        const token = bearerToken(request);
        if (!token) {
          sendJson(response, 401, { error: "unauthorized" }, corsHeaders);
          return;
        }
        db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
        sendJson(response, 200, { ok: true }, corsHeaders);
        return;
      }

      if (request.method === "GET" && (route === "/api/v1/player/me" || route === "/api/v1/player/state")) {
        const user = getSessionUser(db, bearerToken(request));
        if (!user) {
          sendJson(response, 401, { error: "unauthorized" }, corsHeaders);
          return;
        }
        if (route.endsWith("/me")) {
          sendJson(response, 200, {
            player: { id: user.id, username: user.username, createdAtMs: user.created_at_ms }
          }, corsHeaders);
        } else {
          const row = db.prepare(
            "SELECT revision, state_json, updated_at_ms FROM player_state WHERE user_id = ?"
          ).get(user.id);
          sendJson(response, 200, {
            revision: row.revision,
            state: JSON.parse(row.state_json),
            updatedAtMs: row.updated_at_ms
          }, corsHeaders);
        }
        return;
      }

      sendJson(response, 404, { error: "not_found" }, corsHeaders);
    } catch (error) {
      if (response.headersSent || response.destroyed) return;
      sendJson(response, error.status || 500, {
        error: error.status ? "bad_request" : "internal_error"
      }, corsHeaders);
    }
  });

  const webSockets = new WebSocketServer({ noServer: true, maxPayload: 4096 });
  server.on("upgrade", (request, socket, head) => {
    const url = new URL(request.url || "/", "http://localhost");
    if (url.pathname !== "/realtime") {
      socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
      socket.destroy();
      return;
    }
    webSockets.handleUpgrade(request, socket, head, (webSocket) => {
      webSockets.emit("connection", webSocket, request);
    });
  });

  webSockets.on("connection", (webSocket) => {
    let authenticated = false;
    let messageCount = 0;
    let windowStartedAt = Date.now();
    const authTimeout = setTimeout(() => {
      if (!authenticated && webSocket.readyState === WebSocket.OPEN) webSocket.close(4001, "Authentication required");
    }, 5000);

    webSocket.on("message", (raw) => {
      if (raw.length > 4096) {
        webSocket.close(1009, "Message too large");
        return;
      }
      const now = Date.now();
      if (now - windowStartedAt > 60000) {
        windowStartedAt = now;
        messageCount = 0;
      }
      messageCount += 1;
      if (messageCount > 30) {
        webSocket.close(4008, "Rate limit exceeded");
        return;
      }

      let message;
      try {
        message = JSON.parse(raw.toString("utf8"));
      } catch {
        webSocket.send(JSON.stringify({ type: "error", code: "invalid_json" }));
        return;
      }

      if (!authenticated) {
        if (message.type !== "auth" || typeof message.token !== "string") {
          webSocket.close(4001, "Send auth message first");
          return;
        }
        const user = getSessionUser(db, message.token);
        if (!user) {
          webSocket.close(4003, "Invalid session");
          return;
        }
        authenticated = true;
        clearTimeout(authTimeout);
        webSocket.send(JSON.stringify({
          type: "authenticated",
          playerId: user.id,
          serverTimeMs: Date.now()
        }));
        return;
      }

      if (message.type === "ping") {
        webSocket.send(JSON.stringify({ type: "pong", serverTimeMs: Date.now() }));
      } else {
        webSocket.send(JSON.stringify({ type: "error", code: "event_not_implemented" }));
      }
    });

    webSocket.on("close", () => clearTimeout(authTimeout));
  });

  return {
    server,
    db,
    close() {
      webSockets.close();
      server.close();
      db.close();
    }
  };
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const app = createApp();
  const host = process.env.HOST || "0.0.0.0";
  const port = Number(process.env.PORT || 8787);
  app.server.listen(port, host, () => {
    console.log(`TIDEFALL test server listening on http://${host}:${port}`);
    console.log("Prototype only: do not expose this server directly to the public internet.");
  });
}
