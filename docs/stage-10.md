# Stage 10 — Final QA and release readiness

Date: 2026-12-25  
Status: local implementation and deployment preparation complete; production dependency audit is clean; provider deployment and hosted verification remain unperformed.

## Architecture and scope

The release has a Phaser 3 / TypeScript client in `client/`, a Colyseus 0.18 authoritative server in `server/`, and shared gameplay and protocol contracts in `shared/`. It supports Practice Mode against AI, Local Two Player, and private-code Online Two Player. The server owns online room state, accepted inputs, combat, health, timer, and results. The client owns presentation, controls, audio, and responsive UI.

## Audio

`AudioManager` remains the only game module that imports plinkfx. It uses `plinkfx/core` and selected definitions from `plinkfx/sounds`, behind the existing backend interface. Menu and lobby controls, attacks, blocks, jumping, landing, hits, KO, countdown, victory, and defeat route through typed audio cues. `AudioSettings` continues to persist independent music and SFX levels plus mute state. The first pointer or keyboard gesture unlocks Web Audio; effect playback failures are caught; effects stop on pause and teardown. Music controls remain available, but no background track is present.

Installed package: `plinkfx@0.3.0`, exact lockfile integrity `sha512-SOtJ54SfJG6ptpdnNCOuh5uLWTK/jeZ/GNUumIo2hnfIqI82Bs9lowJNv+GrVWMgJrtnvtvNMp+3j9w+iggIZA==`. The package contains a MIT `LICENSE` for code and CC0 1.0 `LICENSE-SOUNDS` for sound definitions. The published package declares Node >=18 and provides TypeScript declarations and `/core` and `/sounds` exports. The installed API and licenses were inspected locally. Upstream: [npm package](https://www.npmjs.com/package/plinkfx) and [source repository](https://github.com/maximilianfeix/plinkfx). Its release history and maintenance footprint are limited, so recheck it before future upgrades.

The Chromium Playwright check observed a running Web Audio context and buffer sources starting after the first menu click, confirmed effects-volume zero stops further starts, and confirmed music and effects controls remain independent and persist across reload. Browser Web Audio playback was verified; system-speaker output was not separately captured. Firefox and WebKit passed the responsive menu and audio-settings test, but SFX playback was not separately exercised in those engines.

Future audio asset checklist: obtain an approved music track and record its provenance; preserve its source under `art-source/`; process it into `client/public/assets/audio/`; map it behind `AudioManager`; verify mute, independent volume, unlock, pause, stop, and browser playback. To replace one generated effect, add an approved asset through the same manager boundary without changing combat or scenes.

## Security and dependencies

Production server startup now requires comma-separated, valid HTTPS `ALLOWED_ORIGINS`; production WebSocket handshakes also require an allowed Origin. Local development retains its two local origins. The production client accepts only `wss://` and no longer falls back to localhost. Browser test hooks and `netdebug` are development-only. The health route returns only status, service name, and stage. No credentials were found in tracked configuration; `.env.example` contains local safe values only.

The audit initially found 11 advisories, including test-tool findings. Vitest was updated from 2.1.9 to 4.1.12. Stage 10A migrated the server and transport together to `@colyseus/core@0.18.30` and `@colyseus/ws-transport@0.18.5`, replaced the 0.16 browser client with `@colyseus/sdk@0.18.9`, and moved the shared protocol to `@colyseus/schema@5.0.53`. Schema 5 uses schema factory definitions, and Colyseus matchmaking HTTP routes are mounted through the transport Express app. The transport's `beforeUpgrade` hook enforces the allowed-origin policy for WebSocket handshakes. Node 22 is now the minimum runtime. Full unit/server and two-client browser tests pass after migration. Both `npm audit` and `npm audit --omit=dev` report zero vulnerabilities. Details are in [Stage 10A](stage-10a.md).

## Performance and browser review

Production client output after migration: 1,739.37 kB minified JavaScript (417.56 kB gzip), plus 5.59 kB CSS. Vite still reports its 500 kB chunk advisory. The sound integration adds only selected definitions through tree-shakable subpath imports; no sound files or complete catalog are copied to `public/`. No code splitting was added because there is no safely measured boundary that would improve initial load without risking game startup or online initialization. Existing Stage 9 performance and lifecycle coverage remains in place.

Chromium ran the complete 31-test Playwright suite at desktop, laptop, tablet, and narrow viewport sizes. A dedicated smoke test also passed in Firefox and WebKit. It checks initialization, both local mode launches, audio settings, a narrow viewport, and absence of browser console errors. Full fighting and online flows were not run in Firefox or WebKit.

## Assets and deployment

All eight hashes in `docs/asset-audit.md` were recomputed and matched exactly. No original file under `art-source/` changed. Cloudflare Pages SPA fallback is in `client/public/_redirects`. `render.yaml` defines the Node web service, clean install/build/prune commands, start command, health path, production mode, and an unsynced `ALLOWED_ORIGINS` value that must be supplied in Render. The production server was built and started locally after pruning development dependencies; health returned 200 for the configured Origin, an unapproved Origin returned 403, and shutdown completed cleanly. The shared workspace now exports built JavaScript for Node runtime. `docs/deployment.md` provides provider settings and an environment-variable reference. No provider resource was created and no hosted URL or behavior is claimed.

## Verification results

- `npm run typecheck`: passed for shared, client, and server.
- `npm run test:unit`: 41 passed, including four real Colyseus server integration tests and a production CORS regression test.
- `npm run build`: shared, client, and server passed; Vite bundle advisory remains.
- `npm run test:e2e`: 31 passed, including browser SFX/preferences and two independent clients for online play.
- Browser smoke test: Chromium, Firefox, and WebKit each passed 1/1; console errors were checked in each.
- Exact Render clean install/build/prune pipeline: passed with `NODE_ENV=production`; production runtime dependency tree installed successfully.
- Production-mode local health/CORS check: allowed Origin 200, unapproved Origin 403, server stayed up and shut down cleanly.
- `npm audit`: zero vulnerabilities.
- `npm audit --omit=dev`: zero vulnerabilities.
- Firefox and WebKit responsive menu/audio-settings test: 1 passed in each engine.
- Asset SHA-256 verification: all eight matched.
- `git diff --check`: passed after documentation and release artifacts were added.
- Deployed smoke test: not run; deployment is not verified.

