import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import WebSocket from "ws";
import { createApp } from "../src/server.js";

test("register, authenticate, read player state, and authenticate realtime socket", async (t) => {
  const app = createApp({ databasePath: ":memory:", corsOrigin: "*" });
  app.server.listen(0, "127.0.0.1");
  await once(app.server, "listening");
  t.after(() => app.close());

  const address = app.server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const health = await fetch(baseUrl + "/health");
  assert.equal(health.status, 200);
  assert.equal((await health.json()).ok, true);

  const register = await fetch(baseUrl + "/api/v1/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "test_player", password: "correct-horse-battery" })
  });
  assert.equal(register.status, 201);
  const session = await register.json();
  assert.ok(session.token);

  const me = await fetch(baseUrl + "/api/v1/player/me", {
    headers: { Authorization: `Bearer ${session.token}` }
  });
  assert.equal(me.status, 200);
  assert.equal((await me.json()).player.username, "test_player");

  const state = await fetch(baseUrl + "/api/v1/player/state", {
    headers: { Authorization: `Bearer ${session.token}` }
  });
  assert.equal(state.status, 200);
  const stateBody = await state.json();
  assert.equal(stateBody.state.regionId, "starter-island");
  assert.equal(stateBody.revision, 1);

  const duplicate = await fetch(baseUrl + "/api/v1/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "test_player", password: "correct-horse-battery" })
  });
  assert.equal(duplicate.status, 409);

  const login = await fetch(baseUrl + "/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "test_player", password: "correct-horse-battery" })
  });
  assert.equal(login.status, 200);
  const loginBody = await login.json();

  const socket = new WebSocket(`ws://127.0.0.1:${address.port}/realtime`);
  await once(socket, "open");
  const authenticatedMessage = once(socket, "message");
  socket.send(JSON.stringify({ type: "auth", token: loginBody.token }));
  const [raw] = await authenticatedMessage;
  const socketMessage = JSON.parse(raw.toString("utf8"));
  assert.equal(socketMessage.type, "authenticated");
  socket.close();
});
