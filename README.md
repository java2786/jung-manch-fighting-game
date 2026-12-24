# Jung Manch

Jung Manch is a browser-based 2D arcade fighting game. The current development build includes the Stage 7 Colyseus private-room lobby, alongside the existing Single Player and Local Two Player modes. Online mode connects two players and confirms lobby readiness; online combat is a later stage.

## Technology stack

Phaser 3, TypeScript (strict mode), Vite, Node.js, Colyseus 0.16, WebSocket transport, shared Colyseus Schema contracts, npm workspaces, Vitest, Playwright, and Git.

Supported runtime: Node.js 20.19.0 or newer (Node.js 24.15.0 was used for the current verification) and npm 10 or newer.

## Repository structure

- `client/` — Phaser application and Vite configuration.
- `server/` — Colyseus server, private lobby room, HTTP health endpoint, and in-memory room-code registry.
- `shared/` — shared lobby Schema, room-code validation, lifecycle and message contracts.
- `tests/` — unit and browser tests.
- `art-source/` — immutable original reference assets; never modified or shipped directly.
- `scripts/` — repeatable character processing and preview generation scripts.
- `docs/asset-audit.md` — Stage 2A inspection findings.
- `docs/asset-processing.md` — Stage 2B processing method and limitations.

## Installation

```bash
npm install
```

Copy `.env.example` to `.env` to configure local and deployment values. The server reads the root `.env` file on startup; Vite reads the same file for `VITE_COLYSEUS_ENDPOINT`.

## Development

```bash
cp .env.example .env
npm run dev              # Vite client and Colyseus server together
npm run dev:client       # http://127.0.0.1:5173
npm run dev:server       # Colyseus/WebSocket and health endpoint on :2567
curl http://127.0.0.1:2567/health
```

For local browsers, `VITE_COLYSEUS_ENDPOINT` defaults to `ws://127.0.0.1:2567` in Vite development. Set `VITE_COLYSEUS_ENDPOINT` to the deployed `wss://` address in the frontend build environment. Set `ALLOWED_ORIGINS` on the server to a comma-separated list of trusted frontend origins. The server binds to `0.0.0.0` by default for Render; `PORT` is configurable and supplied by Render.

## Checks and builds

```bash
npm run typecheck
npm run test:unit
npm run test:e2e
npm run build
npm run assets:pilot
npm run assets:process
npm run assets:preview
```

The production client build is emitted to `client/dist`; the server build is emitted to `server/dist`.

## Stage 6 — single-player and local two-player matches

Run `npm run dev:client` and open <http://127.0.0.1:5173>. At READY, press **1** for SpoonTail versus the KettleRonin AI or **2** for local two-player, then press **Enter** to start the 3-second countdown. Mode changes are accepted only at READY. After a result, press **Enter** to reset and rematch in the selected mode. **Escape** resets and returns to READY.

- **Player 1:** `A` / `D` move, `W` jump, `S` crouch, `J` / `K` punch, `U` / `I` kick, `O` special, `L` block.
- **Player 2 (local mode):** arrow keys move/jump/crouch, numpad `1` / `2` punch, numpad `4` / `5` kick, numpad `6` special, right `Shift` block.
- `H` toggles hitbox visualization during development.

The HUD shows both fighters, health bars, match time, mode, and mode-specific control instructions. AI decisions run only in single-player mode. See [docs/stage-6.md](docs/stage-6.md), [docs/stage-5.md](docs/stage-5.md), [docs/stage-3.md](docs/stage-3.md), and [docs/stage-4.md](docs/stage-4.md) for implementation details and validation.

## Stage 7 — online private rooms

At READY, press **3** to open the Online Two Player lobby. Player 1 chooses **Create Room** and shares the six-character code. Player 2 chooses Online Two Player in another browser, enters the code, and selects **Join Room**. Both players can toggle Ready; the server confirms match-ready only after both are ready. **Leave Room** disconnects the current player, and **Back to Modes** returns to the local mode selector. This stage ends at lobby confirmation and does not start a local or online fight.

For development, run `npm run dev` and use two independent browser contexts (for example, two browser profiles or a normal and private window) at <http://127.0.0.1:5173>. Do not use Local Two Player controls as a substitute for testing the network lobby. See [docs/stage-7.md](docs/stage-7.md) for the room lifecycle, protocol, security checks, tests, and limitations.
