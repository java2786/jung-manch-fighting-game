# Jung Manch

Jung Manch is a browser-based 2D arcade fighting game. The current development experience is the Stage 3 movement environment: a Phaser 3 client with both processed fighters in the dojo, SpoonTail movement controls, a Node.js/TypeScript backend health service, and shared TypeScript contracts.

## Technology stack

Phaser 3, TypeScript (strict mode), Vite, Node.js, Colyseus-compatible server architecture, WebSocket-ready backend dependencies, npm workspaces, Vitest, Playwright, and Git.

Supported runtime: Node.js 20.19.0 or newer (Node.js 24.15.0 was used for the current verification) and npm 10 or newer.

## Repository structure

- `client/` — Phaser application and Vite configuration.
- `server/` — TypeScript HTTP foundation and health endpoint.
- `shared/` — shared constants and contracts imported by client/server.
- `tests/` — unit and browser tests.
- `art-source/` — immutable original reference assets; never modified or shipped directly.
- `scripts/` — repeatable character processing and preview generation scripts.
- `docs/asset-audit.md` — Stage 2A inspection findings.
- `docs/asset-processing.md` — Stage 2B processing method and limitations.

## Installation

```bash
npm install
```

Optional backend configuration can be copied from `.env.example`. The server defaults to `127.0.0.1:2567`.

## Development

```bash
npm run dev              # client and server together
npm run dev:client       # http://127.0.0.1:5173
npm run dev:server       # http://127.0.0.1:2567
curl http://127.0.0.1:2567/health
```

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
