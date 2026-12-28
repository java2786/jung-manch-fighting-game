# Jung Manch

Jung Manch is a browser-based 2D arcade fighting game. The current development build includes the Stage 8 server-authoritative online match, alongside Single Player and Local Two Player modes.

## Technology stack

Phaser 3, TypeScript (strict mode), Vite, Node.js, Colyseus 0.18, WebSocket transport, shared Colyseus Schema 5 contracts, npm workspaces, Vitest, Playwright, and Git.

Supported runtime: Node.js 22 or newer and npm 10 or newer. Stage 10A checks used Node.js 26.14.0, npm 11.21.3, Vitest 4.1.12, and Vite 6.4.6 for the client.

## Repository structure

- `client/` — Phaser application and Vite configuration.
- `server/` — Colyseus server, private lobby room, HTTP health endpoint, and in-memory room-code registry.
- `shared/` — shared lobby/match Schema, room-code validation, input contracts, and fighter/combat rules used by client and server.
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

Run `npm run dev:client` and open <http://127.0.0.1:5173>. Choose Practice Mode or Local Two Player from the main menu; the keyboard shortcuts **1** and **2** remain available at READY. Press **Enter** to start the 3-second countdown. After a result, use the result panel's Rematch button or press **Enter**. **Escape** returns to the menu.

- **Player 1:** `A` / `D` move, `W` jump, `S` crouch, `J` / `K` punch, `U` / `I` kick, `O` special, `L` block.
- **Player 2 keyboard-only fallback:** arrow keys move/jump/crouch, `N` / `M` punch, `,` / `.` kick, `/` special, right `Shift` block. Numpad `1` / `2` / `4` / `5` / `6` remain optional aliases.
- `H` toggles hitbox visualization during development.

### Xbox controller and Mac keyboard

In Local Two Player, open the device setup and choose **Player 1: Controller / Player 2: Keyboard** (default) or **Player 1: Keyboard / Player 2: Controller**. The standard Xbox mapping is left stick or D-pad to move, A to jump, B to crouch, X/Y for light/heavy punch, LB/RB for light/heavy kick, RT for special, and LT to block. The controller Menu button starts or pauses when the controller is Player 1. The Mac keyboard layout is A/D to move, W to jump, S to crouch, J/K for punches, U/I for kicks, O for special, and L to block. The **Both players: Keyboard** fallback preserves the prior keyboard-only setup.

Connect an Xbox controller to the Mac with USB, or pair it in **System Settings → Bluetooth**. Focus the game and press a controller button if it has not appeared in the browser yet. The setup screen lists connected controllers and lets you pick one. Disconnection releases held inputs. Reconnecting at the same browser gamepad index resumes the assignment; a different index must be selected from setup. The browser must expose the Gamepad API and a compatible standard button mapping. Automated Gamepad API mocks are covered in tests; physical controller hardware has not been verified.

The HUD shows both fighters, health bars, match time, mode, and mode-specific control instructions. AI decisions run only in single-player mode. See [docs/stage-6.md](docs/stage-6.md), [docs/stage-5.md](docs/stage-5.md), [docs/stage-3.md](docs/stage-3.md), and [docs/stage-4.md](docs/stage-4.md) for implementation details and validation.

## Stage 8 — online private matches

At READY, press **3** to open the Online Two Player lobby. Player 1 chooses **Create Room** and shares the six-character code. Player 2 chooses Online Two Player in another browser, enters the code, and selects **Join Room**. Both players choose **Ready**. The room starts a three-second countdown when both are ready, then the server simulates movement, attacks, blocking, health, timer, and results. Each player uses `A` / `D`, `W` jump, `S` crouch, `J` / `K` punch, `U` / `I` kick, `O` special, and `L` block for their assigned slot. Press **Escape** to leave the online match.

For local development, run `npm run dev`, open <http://127.0.0.1:5173> in two independent browser contexts (for example, a normal and private window), and complete the create/join/ready flow. Use `?netdebug` on the URL to show connection, room code, slot, RTT, and state update diagnostics. `VITE_COLYSEUS_ENDPOINT` must point to the server WebSocket endpoint for separate computers; configure `ALLOWED_ORIGINS` to permit the frontend origin. See [docs/stage-8.md](docs/stage-8.md) for the authoritative protocol, disconnect behavior, validation, and known limitations, and [docs/stage-7.md](docs/stage-7.md) for the original lobby design.

Server match defaults can be adjusted through `SIMULATION_TICK_RATE` (20–120, default 60), `MATCH_COUNTDOWN_SECONDS` (1–10, default 3), and `MATCH_DURATION_SECONDS` (1–300, default 90). `.env.example` lists the local values.

## Stage 9 — interface, audio controls, and polish

The main menu provides Practice, Local Two Player, Online Match, How to Play, Audio Settings, and Credits. Local matches can be paused with **P**; online matches cannot be paused by one client. Match results show health and duration. Local rematches restart immediately; online rematches start only after both players request one, and either player can cancel while waiting. Music/effects levels and mute preference are saved in browser local storage. Stage 9 itself had no sound source; Stage 10 adds centrally routed plinkfx effects while background music remains pending an approved track. See [docs/stage-9.md](docs/stage-9.md) for Stage 9 details.

## Stage 10 — final QA and deployment preparation

All three modes, private online rooms, UI, and responsive viewports have local regression coverage. Stage 10B passed 41 unit/server tests and 31 Chromium Playwright tests after migrating Colyseus to 0.18 and Schema 5. Dedicated Firefox and WebKit smoke tests also passed, including app initialization, Practice and Local Two Player launches, audio settings, responsive layout, and console-error checks. Both full and production-only npm audits report zero vulnerabilities. The Render install/build/prune pipeline and local production-mode health/CORS behavior were verified. plinkfx 0.3.0 supplies sound effects through `AudioManager`. Production build output is 1.739 MB minified / 418 KB gzip. No Cloudflare Pages or Render deployment has been performed, so hosted multiplayer and provider TLS remain unverified.

See [docs/stage-10.md](docs/stage-10.md), [docs/stage-10a.md](docs/stage-10a.md), [docs/release-checklist.md](docs/release-checklist.md), [docs/deployment.md](docs/deployment.md), and [docs/release-notes.md](docs/release-notes.md).
