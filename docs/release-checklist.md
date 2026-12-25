# Release checklist

Status reflects local verification on 2026-12-25. Deployment has not been performed.

| # | Acceptance area | Status | Evidence / note |
|---:|---|---|---|
| 1 | Single Player regression | PASS | AI, countdown, combat, timeout/KO, results, rematch in unit and Chromium E2E coverage |
| 2 | Local Two Player regression | PASS | Independent controls, blocking, both winners, rematch, pause and timeout in Chromium E2E |
| 3 | Online Two Player regression | PASS | Two independent browser contexts; create/join/ready, authoritative movement, combat, result |
| 4 | Online rematch and cancellation | PASS | Two-context browser flow and server integration coverage |
| 5 | Disconnect/reconnect behavior | PASS | Server integration verifies disconnect grace, reconnect, timeout, and abandonment paths |
| 6 | Room lifecycle and cleanup | PASS | Server integration and invalid/unknown-code browser checks |
| 7 | Responsive browser layouts | PASS | Chromium menu, help, audio, pause, result and canvas at 1440×900, 1280×720, 768×1024, 390×844 |
| 8 | Browser compatibility | PASS | Chromium full suite; Firefox and WebKit responsive menu/audio check. Full combat/online cross-browser coverage remains untested |
| 9 | Production TypeScript checks | PASS | `npm run typecheck` |
| 10 | Unit/server tests | PASS | `npm run test:unit`: 37/37 |
| 11 | Playwright tests | PASS | `npm run test:e2e`: final 30/30 |
| 12 | Production builds | PASS | Shared, client, server build; Vite bundle advisory remains |
| 13 | Dependency security audit | FAIL | Five production-tree advisories remain in Colyseus 0.16 transitive dependencies, including one high `nanoid` finding |
| 14 | Backend security review | FAIL | Explicit production HTTPS CORS and Origin checks are present; unresolved high transitive dependency advisory remains |
| 15 | Frontend configuration review | PASS | No production localhost fallback; HTTPS pages require WSS; debug hooks are development-only |
| 16 | Bundle and performance review | PASS | 1,684.33 kB minified / 400.30 kB gzip; warning documented, no unsafe split |
| 17 | Original asset integrity | PASS | All eight Stage 2A hashes match |
| 18 | Cloudflare Pages readiness | PASS | Build/output and SPA fallback documented and configured; not deployed |
| 19 | Render readiness | PASS | Blueprint, health check and environment configuration prepared; not deployed |
| 20 | Deployment smoke-test readiness | PASS | 15-step smoke test in `docs/deployment.md`; not run against deployed hosts |
| 21 | Documentation completeness | PASS | Stage 10, release checklist, deployment guide, release notes, and README links |
| 22 | AudioManager architecture and preferences | PASS | Central plinkfx adapter, separate persisted music/SFX settings, mute, unlock and cleanup |
| 23 | plinkfx integration and licensing | PASS | Exact 0.3.0 package, API, MIT code and CC0 1.0 sounds inspected; lock integrity recorded |
| 24 | Actual SFX playback in supported browser | PASS | Chromium observed Web Audio sources start after gesture; system-speaker audibility was not separately captured |
| 25 | Background music | NOT TESTED | PENDING APPROVED AUDIO ASSET; controls remain, no track is included |

## Before deployment

- Resolve or formally accept the remaining production dependency advisories before public release.
- Create the Render service and set `ALLOWED_ORIGINS` to the exact HTTPS Pages origin(s).
- Create the Cloudflare Pages project and set `VITE_COLYSEUS_ENDPOINT` to the deployed Render `wss://` URL.
- Follow the deployment smoke test in `docs/deployment.md` with two independent browsers.
- Record deployed URLs and actual smoke-test evidence here before describing deployment as verified.

