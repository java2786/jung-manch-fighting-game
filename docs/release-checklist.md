# Release checklist

Status reflects local verification on 2026-12-25. Stage 10B status: **DEPLOYMENT READY**; provider deployment and hosted verification have not been performed.

| # | Acceptance area | Status | Evidence / note |
|---:|---|---|---|
| 1 | Single Player regression | PASS | AI, countdown, combat, timeout/KO, results, rematch in unit and Chromium E2E coverage |
| 2 | Local Two Player regression | PASS | Independent controls, blocking, both winners, rematch, pause and timeout in Chromium E2E |
| 3 | Online Two Player regression | PASS | Two independent browser contexts; create/join/ready, authoritative movement, combat, result |
| 4 | Online rematch and cancellation | PASS | Two-context browser flow and server integration coverage |
| 5 | Disconnect/reconnect behavior | PASS | Server integration verifies disconnect grace, reconnect, timeout, and abandonment paths |
| 6 | Room lifecycle and cleanup | PASS | Server integration and invalid/unknown-code browser checks |
| 7 | Responsive browser layouts | PASS | Chromium full suite and three-browser smoke; menu, audio and narrow 390×844 viewport checks |
| 8 | Browser compatibility | PASS | Chromium full suite; Firefox and WebKit smoke each check initialization, Practice, Local Two Player, audio, responsive layout, and console errors. Full combat/online cross-browser coverage remains untested |
| 9 | Production TypeScript checks | PASS | `npm run typecheck` |
| 10 | Unit/server tests | PASS | `npm run test:unit`: 41/41, including production CORS regression |
| 11 | Playwright tests | PASS | `npm run test:e2e`: 31/31 Chromium |
| 12 | Production builds | PASS | Shared, client, server build; Vite bundle advisory remains |
| 13 | Dependency security audit | PASS | `npm audit` and `npm audit --omit=dev`: zero vulnerabilities after Stage 10A Colyseus 0.18 migration |
| 14 | Backend security review | PASS | Production HTTPS CORS and allowed-Origin checks run through Colyseus 0.18 HTTP and WebSocket transport hooks |
| 15 | Frontend configuration review | PASS | No production localhost fallback; HTTPS pages require WSS; debug hooks are development-only |
| 16 | Bundle and performance review | PASS | 1,739.37 kB minified / 417.56 kB gzip; warning documented, no unsafe split |
| 17 | Original asset integrity | PASS | All eight Stage 2A hashes match |
| 18 | Cloudflare Pages readiness | PASS | Build/output and SPA fallback documented and configured; not deployed |
| 19 | Render readiness | PASS | Blueprint, health check and environment configuration prepared; not deployed |
| 20 | Deployment smoke-test readiness | PASS | 15-step smoke test in `docs/deployment.md`; not run against deployed hosts |
| 21 | Documentation completeness | PASS | Stage 10/10A, release checklist, deployment guide, release notes, and README links |
| 22 | AudioManager architecture and preferences | PASS | Central plinkfx adapter, separate persisted music/SFX settings, mute, unlock and cleanup |
| 23 | plinkfx integration and licensing | PASS | Exact 0.3.0 package, API, MIT code and CC0 1.0 sounds inspected; lock integrity recorded |
| 24 | Actual SFX playback in supported browser | PASS | Chromium observed Web Audio sources start after gesture; system-speaker audibility was not separately captured |
| 25 | Background music | NOT TESTED | PENDING APPROVED AUDIO ASSET; controls remain, no track is included |

## Stage 10B deployment preparation

| # | Acceptance area | Status | Evidence / note |
|---:|---|---|---|
| 1 | Post-migration Chromium regression | PASS | Full Playwright suite: 31/31 |
| 2 | Post-migration Firefox smoke tests | PASS | 1/1 smoke; no console errors during tested flows |
| 3 | Post-migration WebKit smoke tests | PASS | 1/1 smoke; no console errors during tested flows |
| 4 | TypeScript checks | PASS | All workspaces pass after clean install |
| 5 | Unit/server tests | PASS | 41/41, including production CORS behavior |
| 6 | Production builds | PASS | Shared, client and server; Vite large-chunk warning remains |
| 7 | Dependency audit | PASS | Full and production-only audits: zero vulnerabilities |
| 8 | Cloudflare Pages configuration | PASS | Root directory, `npm ci --include=dev`, shared/client build, `client/dist`, Node 22 and SPA fallback documented and locally exercised |
| 9 | Render configuration | PASS | Root service, production install/build/prune, start command, Node 22 and health path validated locally |
| 10 | Production environment-variable configuration | PASS | Public frontend and backend runtime values documented; no private application secret required |
| 11 | HTTPS and WSS configuration | PASS | Production client accepts only configured WSS; provider TLS not yet exercised |
| 12 | Health-check configuration | PASS | Local production-mode `/health` returned 200 with allowed Origin |
| 13 | Frontend asset loading | PASS | Local browser tests load the game and asset-ready scene; hosted asset delivery not yet tested |
| 14 | Production Single Player | NOT TESTED | No hosted frontend; local Single Player smoke passes in Chromium, Firefox and WebKit |
| 15 | Production Local Two Player | NOT TESTED | No hosted frontend; local mode launch and full Chromium coverage pass |
| 16 | Production Online Two Player | NOT TESTED | No hosted frontend/backend pair |
| 17 | Production server-authoritative combat | NOT TESTED | Local two-client authoritative flow passes; provider-hosted flow remains unverified |
| 18 | Production online rematch | NOT TESTED | No hosted pair; local two-client regression covers rematch and cancellation |
| 19 | Production disconnect/reconnect | NOT TESTED | No hosted pair; server integration covers local disconnect/rejoin and expiry |
| 20 | Production audio SFX | NOT TESTED | No hosted frontend; Chromium local Web Audio SFX test passes |
| 21 | Background music status | NOT TESTED | No approved track; music controls remain available |
| 22 | Original asset integrity | PASS | All eight source hashes match `docs/asset-audit.md` |
| 23 | Documentation completeness | PASS | Provider settings, variable reference, local production checks and hosted smoke plan documented |
| 24 | Actual hosted two-browser verification | NOT TESTED | No Cloudflare Pages/Render credentials or deployed URLs; no external resource was created |

## Before deployment

- Create the Render service and set `ALLOWED_ORIGINS` to the exact HTTPS Pages origin(s).
- Create the Cloudflare Pages project and set `VITE_COLYSEUS_ENDPOINT` to the deployed Render `wss://` URL.
- Follow the deployment smoke test in `docs/deployment.md` with two independent browsers.
- Record deployed URLs and actual smoke-test evidence here before describing deployment as verified.

