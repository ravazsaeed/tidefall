# TIDEFALL test backend

A small, local-first server scaffold for testing account sessions, persistent player state, and an authenticated WebSocket connection. It is intentionally separate from the Godot client and can run on the user's Redmi Note 8 Pro through Termux.

## Runtime

- Node.js 22.13 or newer.
- SQLite through Node's built-in `node:sqlite` module.
- `ws` for WebSocket transport.
- No paid service or external database is required for this prototype.

## Run on Android with Termux

Install Termux from its official GitHub releases: https://github.com/termux/termux-app

Then run:

```sh
pkg update
pkg install nodejs-lts git
node --version
git clone https://github.com/ravazsaeed/tidefall.git
cd tidefall/backend
npm install
npm test
npm start
```

If the installed Node.js version is below 22.13, update Node.js before running the server.

The server listens on port 8787 by default. On the same phone, open `http://127.0.0.1:8787/health` in a browser to verify that it is running.

## API

- `GET /health` — health check.
- `GET /api/v1/world/status` — starter-region metadata. Offline simulation is not enabled yet.
- `POST /api/v1/auth/register` — create a test account; body: `{"username":"player_01","password":"at-least-10-characters"}`.
- `POST /api/v1/auth/login` — create a session.
- `POST /api/v1/auth/logout` — revoke the current session.
- `GET /api/v1/player/me` — read the authenticated player profile.
- `GET /api/v1/player/state` — read the player's initial persisted state.
- `WS /realtime` — send an `{"type":"auth","token":"..."}` message after connecting, then use `{"type":"ping"}` to verify the socket.

Passwords are stored as salted scrypt hashes. Session tokens are random and only their SHA-256 hashes are stored in SQLite. The starter player state is created on registration.

## Important boundaries

This is a development/test server, not a production multiplayer backend. It does not yet implement authoritative movement, inventory mutations, trade, crafting, world ticks, offline progression, regional routing, or anti-cheat rules. The client cannot write arbitrary player state.

Do not configure router port forwarding or expose this server directly to the public internet. A phone is suitable for local testing, not as the permanent production host. A hosted HTTPS game page also cannot safely call a plain HTTP address on the phone in many mobile browsers; use a local development page or a properly secured tunnel for later integration.

## Configuration

Copy `.env.example` to `.env` and adjust values if needed. The default database is stored under `backend/data/`, which is ignored by Git.
