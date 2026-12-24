# Jung Manch

Jung Manch is a browser-based 2D arcade fighting game. This repository currently contains Stage 1, the project foundation: a Phaser 3 client, a Node.js/TypeScript backend health service, and a shared TypeScript package.

## Technology stack

Phaser 3, TypeScript (strict mode), Vite, Node.js, Colyseus-compatible server architecture, WebSocket-ready backend dependencies, npm workspaces, Vitest, Playwright, and Git.

Supported runtime: Node.js 20.19.0 or newer (Node.js 24.15.0 was used for the current verification) and npm 10 or newer.

## Repository structure

- `client/` — Phaser application and Vite configuration.
- `server/` — TypeScript HTTP foundation and health endpoint.
- `shared/` — shared constants and contracts imported by client/server.
- `tests/` — unit and browser tests.
- `art-source/` — immutable original reference assets; not used in Stage 1.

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
```

The production client build is emitted to `client/dist`; the server build is emitted to `server/dist`.

## Current status

Stage 1 is implemented: the responsive foundation screen displays `JUNG MANCH` and `Project Foundation – Stage 1`, the backend exposes structured `/health` JSON, and shared types/constants are compiled and tested.

Gameplay, character rendering, asset extraction, arena integration, menus, animation, combat, AI, local multiplayer, online rooms, audio, and deployment are planned for later stages and are intentionally not implemented here.
