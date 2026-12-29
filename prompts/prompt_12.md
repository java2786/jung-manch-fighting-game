# Jung Manch (JM) — Stage 10: Final QA, Deployment Readiness and Release

Act as a senior game engineering architect, QA lead, DevOps engineer, and release manager.

Your responsibility is to take the existing Jung Manch (JM) project through its final release-readiness stage.

This is the final planned development stage for the initial release.

Do not expand the product scope. Focus on quality, stability, security, deployment configuration, documentation, and release verification.

## 1. Project context

Jung Manch is a browser-based 2D fighting game.

Technology stack:
- Phaser 3
- TypeScript
- Vite
- Node.js
- Colyseus
- WebSocket
- npm workspaces
- Vitest
- Playwright

Deployment targets:
- Frontend: Cloudflare Pages
- Backend: Render

Characters:
- SpoonTail
- KettleRonin

Arena:
- Dojo

Game modes:
- Single Player vs AI
- Local Two Player
- Online Two Player using private room codes

Existing implementation includes:
- Fighter movement and animation
- Combat engine
- Blocking, hit detection, damage, knockback and recovery
- Match timer, countdown, KO and timeout outcomes
- AI opponent
- Local two-player controls
- Colyseus private rooms and lobby
- Server-authoritative online combat
- Online disconnect and reconnect handling
- Main menu and help screen
- HUD, pause/resume, match results
- Local and online rematch
- Audio preferences and safe missing-asset handling

Stage 9 is complete.

Current known limitations:
1. No approved music or sound-effect files are present. Audio playback is pending.
2. Client bundle is approximately 1.673 MB minified and 396 KB gzip. Vite reports a bundle-size advisory.
3. Online testing has been performed locally. Deployed hosting has not been verified.
4. Stage 8 and Stage 9 work has been committed as the checkpoint before this stage.

Read and follow:
- AGENTS.md
- SPEC.md
- GAME_DESIGN.md
- ART_GUIDELINES.md
- IMPLEMENTATION_PLAN.md
- JUNG_MANCH_DEVELOPER_GUIDE.md
- README.md
- All relevant stage documentation

Inspect the actual repository before making assumptions.

## 2. Stage 10 objectives

Complete these workstreams:

1. Full regression and final QA.
2. Production security review.
3. Dependency and build review.
4. Performance and browser compatibility review.
5. Production deployment configuration.
6. Deployment documentation.
7. Release checklist and release notes.
8. Final release-readiness assessment.

Do not start another feature-development stage.

## 3. Full functional regression

Run and verify the complete existing test suite.

### Single Player
- Menu navigation.
- Practice/Single Player launch.
- Countdown.
- Player movement and attacks.
- AI movement and attacks.
- Blocking and damage.
- Health bars.
- Match timer.
- KO and timeout.
- Victory, defeat and draw handling.
- Local pause/resume.
- Results screen.
- Rematch.
- Return to menu.

### Local Two Player
- Both players can control their fighters.
- Movement, jumping, crouching and attacks work.
- Blocking and damage work.
- Both players can win.
- Match results are correct.
- Pause/resume works.
- Rematch resets the match correctly.

### Online Two Player
Use two independent browser contexts.

Verify:
- Room creation.
- Private room code generation.
- Joining an existing room.
- Invalid room code handling.
- Third-player rejection.
- Ready-state synchronization.
- Match starts only when both players are ready.
- Server-authoritative movement and combat.
- Health, timer and match outcome synchronization.
- Rematch agreement and cancellation.
- Player departure during rematch.
- Disconnect and reconnect behavior.
- Disconnect timeout and safe room termination.
- Room cleanup and expiration.

Do not replace real online integration tests with mocks.

If any existing behavior fails, identify the root cause and correct it without weakening test assertions.

## 4. Browser and device QA

Test representative viewport sizes:

- Desktop: 1440 × 900
- Laptop: 1280 × 720
- Tablet: 768 × 1024
- Narrow viewport: 390 × 844

Verify:
- Menu layout.
- Help screen.
- Audio settings.
- Fighting HUD.
- Pause overlay.
- Results screen.
- Canvas scaling.
- Text readability.
- Button accessibility.
- No unexpected horizontal scrolling.
- No clipped or inaccessible controls.

Test supported browser environments where the available Playwright setup permits:
- Chromium
- Firefox
- WebKit

If a browser is unavailable, document it as NOT TESTED rather than claiming success.

Verify that the game does not produce uncaught browser errors or unhandled promise rejections during normal gameplay.

## 5. Production security review

Inspect the entire client/server configuration.

### Backend
Verify:
- Environment variables are used for deployment-specific configuration.
- No credentials, private keys, tokens or secrets are committed.
- CORS uses explicit production origins rather than unrestricted access.
- WebSocket connections use secure transport in production.
- Room codes are generated securely.
- Room membership and player ownership are validated server-side.
- Client input is validated and rate-limited.
- Server-authoritative combat cannot be bypassed by client-side state manipulation.
- Invalid messages are rejected safely.
- Errors do not expose sensitive internal information.
- Health endpoint exposes only appropriate operational information.

### Frontend
Verify:
- No backend secrets are bundled into client JavaScript.
- API and WebSocket endpoints are configurable.
- Production configuration does not silently fall back to localhost.
- No development-only debugging controls are unintentionally exposed.
- Error handling is appropriate when the server is unavailable.

### Configuration
Review:
- `.env.example`
- `.gitignore`
- Vite configuration
- Server configuration
- Cloudflare Pages configuration
- Render configuration

Never invent or commit real credentials.

## 6. Dependency audit

Inspect the current dependency tree and security advisories.

Earlier dependency installation reported:
- 4 moderate advisories
- 1 high advisory

Recheck the current state.

Requirements:
- Identify affected dependencies and dependency paths.
- Distinguish direct and transitive dependencies.
- Identify safe compatible upgrades.
- Apply only upgrades that do not break the existing application.
- Avoid force upgrades and unnecessary major-version migrations.
- Rerun the complete test suite after any dependency changes.
- Document advisories that cannot safely be resolved.

Do not hide or suppress vulnerability reports merely to make the audit appear clean.

## 7. Performance review

Investigate the current client bundle warning.

Current baseline:
- Approximately 1.673 MB minified.
- Approximately 396 KB gzip.

Inspect:
- Phaser contribution.
- Colyseus client contribution.
- Application code.
- Asset loading.
- Unnecessary dependencies.
- Duplicate dependencies.

Determine whether safe code splitting or lazy loading can improve initial loading.

Implement changes only when:
- The split boundary is technically safe.
- Game startup remains correct.
- Online mode still initializes correctly.
- Scene transitions work.
- Production build and browser tests pass.

Do not introduce a large architectural refactor simply to eliminate the Vite warning.

Also review:
- Frame-rate stability.
- Unnecessary update loops.
- Event listener cleanup.
- Memory leaks during scene transitions.
- Repeated room connections.
- Unnecessary asset loading.

Document the actual findings and any remaining performance limitations.

## 8. Production deployment configuration

Prepare the project for the intended deployment architecture.

### Frontend: Cloudflare Pages

Inspect and prepare:
- Correct build command.
- Correct output directory.
- Required environment variables.
- Production API/WebSocket endpoint configuration.
- SPA routing and fallback behavior, if required.
- Asset path correctness.
- Production build verification.

### Backend: Render

Inspect and prepare:
- Correct build command.
- Correct start command.
- Node.js runtime requirements.
- Environment variables.
- Port binding.
- Health-check endpoint.
- CORS configuration.
- WebSocket support.
- Room lifecycle.
- Production logging.

### Secure connection requirements

Production online multiplayer must use secure WebSocket connections (WSS).

The frontend must use the correct deployed backend endpoint rather than localhost.

Do not assume that a local HTTP/WebSocket configuration will work unchanged in production.

### Deployment restrictions

Prepare deployment configuration and documentation.

Do not publish the game, create external resources, modify hosting accounts, or perform irreversible deployment actions without explicit user approval.

Do not invent deployed URLs or claim that hosting works without actual deployment evidence.

If deployment credentials or provider access are unavailable, produce exact step-by-step deployment instructions for the user.

Do not expose secrets in logs, reports or documentation.

## 9. Deployment smoke-test plan

Create a clear smoke-test procedure for after deployment.

It must cover:

1. Frontend loads successfully.
2. Assets load correctly.
3. Main menu works.
4. Single Player starts.
5. Local Two Player starts.
6. Backend health endpoint responds.
7. Online room creation works.
8. Second browser joins successfully.
9. Both players become ready.
10. Online combat works.
11. Rematch works.
12. Disconnect and reconnect behavior is acceptable.
13. WSS connection is successful.
14. Browser console has no critical errors.

Clearly distinguish local test results from deployed test results.

## 10. Original asset integrity

Verify that original assets under `art-source/` remain unchanged.

Compare against the source hashes documented during Stage 2A.

Do not:
- regenerate artwork;
- replace character artwork;
- change sprite extraction;
- modify source atlases;
- add unapproved character assets.

Existing processed assets must continue to work.

## 11. Audio limitation

Audio integration and settings are implemented, but approved audio files are unavailable.

Do not download copyrighted audio or introduce unapproved assets.

Do not claim audible playback has been verified.

Ensure:
- missing audio assets fail gracefully;
- preferences remain functional;
- no browser errors occur due to missing audio;
- documentation clearly states that music and effects are pending approved files.

Include a concise future audio asset checklist in the documentation.

Do not block all other release-readiness work on this limitation.

## 12. Documentation and release artifacts

Update the documentation to reflect actual Stage 10 results.

Create:

`docs/stage-10.md`

`docs/release-checklist.md`

`docs/deployment.md`

`docs/release-notes.md`

Update README.md where appropriate.

Documentation must include:
- Final architecture summary.
- Supported game modes.
- Local setup instructions.
- Test commands.
- Production build commands.
- Environment variables.
- Deployment configuration.
- Deployment instructions.
- Smoke-test instructions.
- Known limitations.
- Audio asset requirements.
- Bundle-size warning, if it remains.
- Security and dependency findings.
- Actual verification status.

Do not duplicate large existing documentation unnecessarily.

## 13. Release scope restrictions

Do not add:
- New characters.
- New arenas.
- Story mode.
- Tournament mode.
- Ranked matchmaking.
- User accounts.
- Database.
- Leaderboards.
- Payments.
- Advertisements.
- Voice chat.
- General chat.
- Mobile touch controls.
- New gameplay systems.

Do not redesign the game.

Do not remove existing functionality.

Do not rewrite stable modules without a demonstrated reason.

## 14. Required final commands

Inspect package.json and execute the actual available project commands.

At minimum, run:

```bash
npm run typecheck
npm run test:unit
npm run build
npm run test:e2e
git diff --check
```

Also run the dependency audit and any existing asset-integrity verification scripts.

If a command fails:
- identify the cause;
- fix it when within scope;
- rerun the affected tests;
- report unresolved failures honestly.

## 15. Final acceptance criteria

Provide PASS, FAIL, or NOT TESTED for:

1. Single Player regression.
2. Local Two Player regression.
3. Online Two Player regression.
4. Online rematch and cancellation.
5. Disconnect/reconnect behavior.
6. Room lifecycle and cleanup.
7. Responsive browser layouts.
8. Browser compatibility.
9. Production TypeScript checks.
10. Unit/server tests.
11. Playwright tests.
12. Production builds.
13. Dependency security audit.
14. Backend security review.
15. Frontend configuration review.
16. Bundle and performance review.
17. Original asset integrity.
18. Cloudflare Pages readiness.
19. Render readiness.
20. Deployment smoke-test readiness.
21. Documentation completeness.
22. Audio integration and missing-asset handling.
23. Actual audible playback, if approved files are still unavailable.

Do not mark deployment as PASS unless it has actually been deployed and verified.

## 16. Final report

Provide:

1. Executive summary.
2. Exact files created and modified.
3. Bugs found and fixes applied.
4. Full test results.
5. Browser and viewport coverage.
6. Security findings.
7. Dependency audit findings.
8. Performance findings.
9. Deployment configuration summary.
10. Remaining limitations.
11. Original asset integrity confirmation.
12. Final Git branch and working-tree status.
13. Exact next steps required from the user, if any.

Conclude with one of these statuses:

- RELEASE READY — all required checks pass and deployment is verified.
- DEPLOYMENT READY — code and configuration pass, but deployment has not been performed.
- RELEASE BLOCKED — one or more critical defects or security issues remain.

**Stop after Stage 10. Do not add another development stage or expand the game scope.**