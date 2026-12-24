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

## Stage 4 combat practice

Run `npm run dev:client` and open <http://127.0.0.1:5173>. The dojo environment shows SpoonTail as Player 1 and KettleRonin as a stationary training target. A deterministic development interface in the browser test harness can reposition the target, make it block, or start a target attack; there is no opponent AI or second keyboard player.

- `A` / `D` — move left and right
- `W` — jump; `S` — crouch while held
- `J` — light punch; `K` — heavy punch
- `U` — light kick; `I` — heavy kick; `O` — special
- `L` — block; `H` — toggle hitbox visualization

The HUD shows health and current fighter states. See [docs/stage-4.md](docs/stage-4.md) for attack values, combat rules, validation, and limitations. Movement architecture is documented in [docs/stage-3.md](docs/stage-3.md).
