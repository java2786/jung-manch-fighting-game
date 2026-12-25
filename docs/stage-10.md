# Stage 10 — Final QA and release readiness

Date: 2026-12-25  
Status: implementation and local regression complete; production dependency audit still has unresolved findings; no deployment performed.

## Architecture and scope

The release has a Phaser 3 / TypeScript client in `client/`, a Colyseus 0.16 authoritative server in `server/`, and shared gameplay and protocol contracts in `shared/`. It supports Practice Mode against AI, Local Two Player, and private-code Online Two Player. The server owns online room state, accepted inputs, combat, health, timer, and results. The client owns presentation, controls, audio, and responsive UI.

## Audio

`AudioManager` remains the only game module that imports plinkfx. It uses `plinkfx/core` and selected definitions from `plinkfx/sounds`, behind the existing backend interface. Menu and lobby controls, attacks, blocks, jumping, landing, hits, KO, countdown, victory, and defeat route through typed audio cues. `AudioSettings` continues to persist independent music and SFX levels plus mute state. The first pointer or keyboard gesture unlocks Web Audio; effect playback failures are caught; effects stop on pause and teardown. Music controls remain available, but no background track is present.

Installed package: `plinkfx@0.3.0`, exact lockfile integrity `sha512-SOtJ54SfJG6ptpdnNCOuh5uLWTK/jeZ/GNUumIo2hnfIqI82Bs9lowJNv+GrVWMgJrtnvtvNMp+3j9w+iggIZA==`. The package contains a MIT `LICENSE` for code and CC0 1.0 `LICENSE-SOUNDS` for sound definitions. The published package declares Node >=18 and provides TypeScript declarations and `/core` and `/sounds` exports. The installed API and licenses were inspected locally. Upstream: [npm package](https://www.npmjs.com/package/plinkfx) and [source repository](https://github.com/maximilianfeix/plinkfx). Its release history and maintenance footprint are limited, so recheck it before future upgrades.

The Chromium Playwright check observed a running Web Audio context and buffer sources starting after the first menu click, confirmed effects-volume zero stops further starts, and confirmed music and effects controls remain independent and persist across reload. Browser Web Audio playback was verified; system-speaker output was not separately captured. Firefox and WebKit passed the responsive menu and audio-settings test, but SFX playback was not separately exercised in those engines.

Future audio asset checklist: obtain an approved music track and record its provenance; preserve its source under `art-source/`; process it into `client/public/assets/audio/`; map it behind `AudioManager`; verify mute, independent volume, unlock, pause, stop, and browser playback. To replace one generated effect, add an approved asset through the same manager boundary without changing combat or scenes.

## Security and dependencies

Production server startup now requires comma-separated, valid HTTPS `ALLOWED_ORIGINS`; production WebSocket handshakes also require an allowed Origin. Local development retains its two local origins. The production client accepts only `wss://` and no longer falls back to localhost. Browser test hooks and `netdebug` are development-only. The health route returns only status, service name, and stage. No credentials were found in tracked configuration; `.env.example` contains local safe values only.

The audit initially found 11 advisories, including test-tool findings. Vitest was updated from 2.1.9 to 4.1.12, which supports the repository's Node 20.19+ floor; the test config now uses `.mts`. The final npm audit still reports five production-tree findings through Colyseus 0.16: four moderate entries involving `@colyseus/core`, `@colyseus/ws-transport`, `@pm2/io`, and `semver`, and one high `nanoid` advisory. npm's offered Colyseus fix requires 0.18 and `@colyseus/schema` 5, while this project uses the 0.16 client and Schema 3; that framework migration was not applied because it is incompatible without a broader migration and full protocol validation. The audit therefore remains a release blocker. The new plinkfx dependency is not reported vulnerable.

## Performance and browser review

Production client output: 1,684.33 kB minified JavaScript (400.30 kB gzip), plus 5.59 kB CSS. Vite still reports its 500 kB chunk advisory. The sound integration adds only selected definitions through tree-shakable subpath imports; no sound files or complete catalog are copied to `public/`. No code splitting was added because there is no safely measured boundary that would improve initial load without risking game startup or online initialization. Existing Stage 9 performance and lifecycle coverage remains in place.

Chromium ran the complete Playwright suite at desktop, laptop, tablet, and narrow viewport sizes. Firefox and WebKit each ran the responsive menu/audio settings check. Full fighting and online flows were not run in Firefox or WebKit.

## Assets and deployment

All eight hashes in `docs/asset-audit.md` were recomputed and matched exactly. No original file under `art-source/` changed. Cloudflare Pages SPA fallback is in `client/public/_redirects`. `render.yaml` defines the Node web service, build/start commands, health path, production mode, and an unsynced `ALLOWED_ORIGINS` value that must be supplied in Render. `docs/deployment.md` provides exact provider setup and smoke-test steps. No provider resource was created and no URL or deployment behavior is claimed.

## Verification results

- `npm run typecheck`: passed for shared, client, and server.
- `npm run test:unit`: 40 passed, including four real Colyseus server integration tests and three production-config checks.
- `npm run build`: shared, client, and server passed; Vite bundle advisory remains.
- `npm run test:e2e`: 30 passed, including the browser SFX and audio preference check and two independent clients for online play.
- Firefox and WebKit responsive menu/audio-settings test: 1 passed in each engine.
- Asset SHA-256 verification: all eight matched.
- `git diff --check`: passed after documentation and release artifacts were added.
- `npm audit`: 5 production-tree findings remain; see dependency section.
- Deployed smoke test: not run; deployment is not verified.

