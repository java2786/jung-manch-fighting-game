# Jung Manch (JM) — Stage 10B: Production Deployment and Hosted Verification

Act as a senior DevOps engineer, cloud deployment architect, and multiplayer game release engineer.

Your task is to prepare and deploy the existing Jung Manch (JM) game using:

- Frontend: Cloudflare Pages
- Backend: Render

This is the final deployment and hosted verification task.

Do not add game features or redesign existing functionality.

## 1. Project context

Jung Manch is a browser-based 2D fighting game.

Technology:
- Phaser 3
- TypeScript
- Vite
- Node.js
- Colyseus 0.18
- Colyseus client 0.18
- Schema 5
- WebSocket
- npm workspaces
- Vitest
- Playwright

Game modes:
- Single Player vs AI
- Local Two Player
- Online Two Player using private room codes

Characters:
- SpoonTail
- KettleRonin

Arena:
- Dojo

Completed work:
- Stages 1–9.
- Stage 10 release-readiness implementation.
- Stage 10A dependency security remediation.
- Colyseus 0.18 coordinated migration.
- plinkfx sound effects integration.
- Production configuration and security checks.
- Release documentation.

Latest verified results:
- TypeScript: PASS.
- Unit/server tests: 40/40 PASS.
- Playwright: 30/30 PASS.
- Production builds: PASS.
- npm audit: zero vulnerabilities.
- npm audit --omit=dev: zero vulnerabilities.
- Asset hashes: all eight matched.
- Graceful server shutdown: PASS.
- Online multiplayer: PASS in two independent Chromium browser contexts.

Known limitations:
- Background music remains pending an approved track.
- Client bundle is approximately 1,739.37 kB minified and 417.56 kB gzip.
- Vite large-chunk advisory remains.
- Firefox and WebKit were not rerun after the Colyseus 0.18 migration.
- No deployment has been performed.

## 2. First inspect the repository

Read:
- AGENTS.md
- SPEC.md
- README.md
- docs/stage-10.md
- docs/stage-10a.md
- docs/release-checklist.md
- docs/deployment.md
- docs/release-notes.md

Inspect:
- Root package.json.
- Client and server package manifests.
- package-lock.json.
- render.yaml.
- Cloudflare SPA fallback configuration.
- `.env.example`.
- `.gitignore`.
- Vite configuration.
- Server startup and health-check configuration.
- Production API and WebSocket endpoint configuration.

Verify the actual Git branch and working-tree status.

Preserve existing work. Do not reset, clean or overwrite files.

## 3. Post-migration browser verification

Before deployment, run the existing browser smoke tests in:

- Chromium.
- Firefox.
- WebKit.

At minimum, verify:
- Application initialization.
- Main menu.
- Single Player launch.
- Local Two Player launch.
- Audio settings.
- Responsive layout.
- No browser console errors during the tested flows.

Run the full existing combat and online Playwright suite in Chromium.

If the environment supports full Firefox and WebKit gameplay testing without major infrastructure changes, run it. Otherwise clearly document the reduced browser coverage.

Do not claim that Firefox or WebKit passed full multiplayer testing if only smoke tests were performed.

## 4. Cloudflare Pages preparation

Inspect and prepare the frontend deployment.

Verify:

- Correct npm build command.
- Correct build working directory.
- Correct output directory.
- Required environment variables.
- Production backend endpoint.
- Production WebSocket endpoint.
- SPA fallback behavior.
- Static asset paths.
- No localhost fallback in production.
- No backend secrets exposed in client bundles.

Verify that production frontend configuration uses the deployed backend endpoint.

Document the exact Cloudflare Pages settings required.

Do not invent account IDs, project names, domain names or deployed URLs.

## 5. Render preparation

Inspect and prepare backend deployment.

Verify:

- Correct repository root or service root.
- Correct build command.
- Correct start command.
- Node.js version compatibility.
- Port binding.
- Health-check endpoint.
- Environment variables.
- CORS configuration.
- WebSocket support.
- Colyseus 0.18 transport configuration.
- Room lifecycle and cleanup.
- Production logging.
- Graceful shutdown.

Verify that the backend can start in production mode using the intended environment configuration.

Production WebSocket connections must use WSS.

## 6. Production environment variables

Prepare a complete environment-variable reference.

For every variable document:
- Name.
- Whether it belongs to frontend or backend.
- Whether it is required.
- Example format without real secrets.
- Purpose.
- Where it must be configured.

Distinguish:
- Public frontend variables.
- Private backend variables.
- Build-time variables.
- Runtime variables.

Never place private server secrets in Vite environment variables.

Never commit credentials or expose them in logs.

## 7. Deployment configuration validation

Validate:
- Cloudflare Pages configuration.
- Render configuration.
- Build and start commands.
- npm workspace installation behavior.
- Production dependency installation.
- Node.js compatibility.
- Environment variable handling.
- CORS.
- HTTPS and WSS.
- Health checks.
- SPA routing.
- Static asset loading.

Do not assume that a successful local build proves that deployment configuration works.

Use the actual deployment configuration where possible.

## 8. Deployment approval boundary

Prepare everything required for deployment.

Do not create external resources, publish the frontend, deploy the backend, change DNS, modify domains or perform irreversible external actions without explicit user approval.

If the user has not provided hosting access or credentials:

- Do not invent them.
- Do not ask for passwords or secret values in chat.
- Provide exact instructions for configuring Cloudflare Pages and Render.
- Clearly identify which settings the user must enter in the respective dashboards.
- Stop before actual deployment.

If authorized hosting integrations are available, inspect what actions they support and request approval before publishing.

Do not claim deployment succeeded unless actual deployed URLs and verification evidence exist.

## 9. Hosted smoke-test plan

Prepare the following real-world test after deployment.

### Frontend
1. Open the deployed frontend URL.
2. Verify successful loading.
3. Verify all game assets load.
4. Verify main menu.
5. Start Single Player.
6. Start Local Two Player.
7. Verify audio effects after a user gesture.
8. Verify responsive layout.

### Backend
1. Open the backend health endpoint.
2. Verify healthy response.
3. Verify production logs contain no critical startup errors.
4. Verify secure WebSocket support.

### Online multiplayer

Use two independent browser contexts or devices.

1. Player 1 opens the deployed frontend.
2. Player 1 creates a private room.
3. Player 2 opens the same deployed frontend.
4. Player 2 joins using the private room code.
5. Both players become ready.
6. The match starts.
7. Movement synchronizes.
8. Attacks and blocking work.
9. Health and timer synchronize.
10. KO and result presentation work.
11. Both players request rematch.
12. Mutual rematch starts correctly.
13. Cancellation works.
14. Disconnect and reconnect are tested.
15. No critical console or WebSocket errors occur.

Confirm that the clients communicate with the deployed Render backend through WSS, not localhost.

Document the actual deployed URLs only after they have been verified.

## 10. Documentation

Update:
- docs/stage-10.md
- docs/deployment.md
- docs/release-checklist.md
- docs/release-notes.md
- README.md where necessary.

Document:
- Exact Cloudflare Pages settings.
- Exact Render settings.
- Environment variable reference.
- Deployment steps.
- Build and start commands.
- Health-check URL format.
- WSS endpoint format.
- Hosted smoke-test procedure.
- Actual browser test coverage.
- Actual deployment status.
- Remaining limitations.

Keep all documentation consistent.

## 11. Final verification

Run relevant commands:

```bash
npm install
npm run typecheck
npm run test:unit
npm run build
npm run test:e2e
npm audit
npm audit --omit=dev
git diff --check
```

Run the browser-specific smoke tests in Firefox and WebKit after the migration.

Do not weaken tests or remove existing coverage.

## 12. Final acceptance criteria

Provide PASS, FAIL or NOT TESTED for:

1. Post-migration Chromium regression.
2. Post-migration Firefox smoke tests.
3. Post-migration WebKit smoke tests.
4. TypeScript checks.
5. Unit/server tests.
6. Production builds.
7. Dependency audit.
8. Cloudflare Pages configuration.
9. Render configuration.
10. Production environment-variable configuration.
11. HTTPS and WSS configuration.
12. Health-check configuration.
13. Frontend asset loading.
14. Production Single Player.
15. Production Local Two Player.
16. Production Online Two Player.
17. Production server-authoritative combat.
18. Production online rematch.
19. Production disconnect/reconnect.
20. Production audio SFX.
21. Background music status.
22. Original asset integrity.
23. Documentation completeness.
24. Actual hosted two-browser verification.

Distinguish deployment readiness from actual deployment verification.

## 13. Final report

Provide:

1. Executive summary.
2. Exact files created and modified.
3. Cloudflare Pages configuration.
4. Render configuration.
5. Environment-variable reference.
6. Browser verification results.
7. Test results.
8. Security verification.
9. Actual deployment status.
10. Hosted multiplayer verification, if deployed.
11. Known limitations.
12. Git branch and working-tree status.
13. Exact actions still required from the user.

Use one of these statuses:

- DEPLOYMENT READY — all configuration and local verification pass, but actual hosting has not been verified.
- RELEASE READY — deployment has succeeded and hosted smoke tests pass.
- RELEASE BLOCKED — a critical defect or deployment/security issue remains.

Do not mark RELEASE READY without actual hosted two-browser verification.

**Stop after deployment preparation and verification. Do not add new game features or another development stage.**