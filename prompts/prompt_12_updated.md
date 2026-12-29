# Jung Manch (JM) — Stage 10: Final QA, Sound Effects, Deployment Readiness and Release

Act as a senior game engineering architect, QA lead, DevOps engineer, audio integration engineer, and release manager.

Your responsibility is to take the existing Jung Manch (JM) project through its final release-readiness stage.

This is the final planned development stage for the initial release.

Do not expand the product scope. Focus on quality, stability, security, sound effects integration, deployment configuration, documentation, and release verification.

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
- AudioManager and persistent audio preferences
- Safe missing-audio-asset handling

Stage 9 is complete.

Current known limitations:
1. No approved background music files are present.
2. Audio settings and integration are implemented, but actual music and sound playback have not been verified.
3. Client bundle is approximately 1.673 MB minified and 396 KB gzip. Vite reports a bundle-size advisory.
4. Online testing has been performed locally. Deployed hosting has not been verified.

## 2. Repository inspection and preservation

Before making changes:

- Inspect the actual repository, current branch and working-tree status.
- Read and follow:
  - AGENTS.md
  - SPEC.md
  - GAME_DESIGN.md
  - ART_GUIDELINES.md
  - IMPLEMENTATION_PLAN.md
  - JUNG_MANCH_DEVELOPER_GUIDE.md
  - README.md
  - All relevant stage documentation.
- Inspect package.json files and the existing npm workspace structure.
- Inspect the existing AudioManager and AudioSettings implementation.
- Inspect existing tests and deployment configuration.

Preserve all existing Stage 1–9 functionality.

Do not assume that Stage 8 and Stage 9 changes are committed. Verify the actual Git status.

Do not reset, clean, stash, discard or overwrite existing work.

Do not modify unrelated files.

If the working tree contains uncommitted changes, preserve them and report their status. Do not create unnecessary commits or change branches without a clear reason.

## 3. Stage 10 objectives

Complete these workstreams:

1. Full regression and final QA.
2. Sound effects integration using plinkfx.
3. Production security review.
4. Dependency and build review.
5. Performance and browser compatibility review.
6. Production deployment configuration.
7. Deployment documentation.
8. Release checklist and release notes.
9. Final release-readiness assessment.

Do not start another feature-development stage.

## 4. Full functional regression

Run and verify the complete existing test suite.

### Single Player

Verify:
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

Verify:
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

If existing behavior fails, identify the root cause and correct it without weakening test assertions.

## 5. Browser and device QA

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

## 6. Production security review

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

## 7. Dependency audit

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

Include the newly introduced audio dependency in the audit.

## 8. Performance review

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
- Audio library contribution.

Determine whether safe code splitting or lazy loading can improve initial loading.

Implement changes only when:
- The split boundary is technically safe.
- Game startup remains correct.
- Online mode still initializes correctly.
- Scene transitions work.
- Audio initialization remains correct.
- Production build and browser tests pass.

Do not introduce a large architectural refactor simply to eliminate the Vite warning.

Also review:
- Frame-rate stability.
- Unnecessary update loops.
- Event listener cleanup.
- Memory leaks during scene transitions.
- Repeated room connections.
- Unnecessary asset loading.
- Audio resource cleanup.

Document the actual findings and any remaining performance limitations.

## 9. Sound Effects Integration — plinkfx (CC0)

The project currently has an AudioManager and persistent audio preferences, but no approved audio assets.

Integrate `plinkfx` as the initial sound-effects provider to enable basic gameplay and UI audio without manually sourcing, downloading, exporting or managing individual audio files.

### 9.1 Installation and licensing

Before installation:
- Inspect the current official npm package, API, TypeScript declarations and licensing.
- Verify that sound definitions are covered by CC0 1.0 and library code by MIT.
- Verify package compatibility with the project's browser, TypeScript and Vite setup.
- Check the package's maintenance status and current version.
- Do not assume undocumented APIs or use outdated examples.

Install a stable, explicitly pinned version.

Official package:
https://www.npmjs.com/package/plinkfx

Record the installed version and licence information in the documentation.

If licensing, package integrity or browser compatibility cannot be verified, do not integrate it. Report the issue and preserve the existing safe AudioManager behavior.

### 9.2 Audio integration architecture

Integrate plinkfx behind the existing `AudioManager`.

Important architectural requirement:

Do not allow Phaser scenes, combat modules, fighter controllers or UI components to import plinkfx directly.

All sound playback must go through AudioManager.

Use appropriate named effects for:

- Light and heavy hits.
- Punches and kicks.
- Blocking.
- Jumping and landing.
- Special attacks.
- Fighter damage and KO.
- Countdown and match start.
- Victory and defeat.
- Menu navigation and button confirmation.

Select sounds that suit a 2D fighting game.

Avoid excessive, repetitive or distracting effects.

### 9.3 Audio preferences and browser behavior

- Connect effects to the existing SFX volume setting.
- Respect the existing mute preference.
- Keep music and SFX volume independent.
- Unlock browser audio on the first valid user gesture.
- Handle unavailable audio contexts and playback failures gracefully.
- Stop active sounds when required during pause, scene transitions and cleanup.
- Do not create multiple audio engines or duplicate event listeners.
- Avoid playing sounds before audio is unlocked.
- Ensure audio settings persist after reload.
- Avoid unnecessary overlapping sounds during repeated combat events.

Use selective imports or supported subpath imports wherever possible.

Do not import the entire sound catalogue unnecessarily.

### 9.4 Future maintainability

Keep plinkfx replaceable through the existing AudioManager abstraction.

Future custom audio files should be addable through the same abstraction without requiring changes to:
- CombatEngine.
- Combatant.
- FighterModel.
- PlayerController.
- FightingScene.
- UI components.

Do not build a separate audio asset management system for this integration.

Do not couple gameplay logic to a specific sound library.

### 9.5 Background music

Do not add unapproved background music.

Keep the existing music controls and preference persistence.

Background music remains pending until an approved music track is supplied.

Do not use plinkfx as a substitute for background music unless its official functionality explicitly supports the required use and the result is appropriate. Prefer keeping music and SFX responsibilities separate.

### 9.6 Audio verification

Verify actual audible SFX playback in a supported browser after a user gesture.

Test:
- At least one UI sound.
- At least one attack sound.
- A block sound.
- A special attack sound.
- KO or victory sound.
- Independent music and SFX volume.
- Mute and unmute.
- Audio preference persistence.
- Pause/resume and scene cleanup.
- No duplicate sounds or uncontrolled overlapping playback.
- Safe behavior when audio initialization fails.

Run all existing unit, integration and Playwright tests.

Inspect the production bundle to confirm that selective imports have not unnecessarily included the entire sound catalogue.

If the package cannot be integrated reliably:
- Do not introduce a substitute without approval.
- Preserve the existing safe AudioManager behavior.
- Report the reason.
- Mark SFX playback as pending.

Report SFX playback and background music separately.

Never claim that background music is available when no approved track exists.

## 10. Production deployment configuration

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

## 11. Deployment smoke-test plan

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
15. SFX playback works after the first user gesture.

Clearly distinguish local test results from deployed test results.

## 12. Original asset integrity

Verify that original assets under `art-source/` remain unchanged.

Compare against the source hashes documented during Stage 2A.

Do not:
- regenerate artwork;
- replace character artwork;
- change sprite extraction;
- modify source atlases;
- add unapproved character assets.

Existing processed assets must continue to work.

## 13. Documentation and release artifacts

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
- AudioManager architecture.
- plinkfx version and licence information, if integrated.
- Sound effect integration and verification results.
- Background music status.
- Bundle-size warning, if it remains.
- Security and dependency findings.
- Actual verification status.

Include a concise future audio asset checklist for adding approved custom music or replacing individual sound effects.

Do not duplicate large existing documentation unnecessarily.

## 14. Release scope restrictions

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

Do not introduce unnecessary audio infrastructure.

## 15. Required final commands

Inspect package.json and execute the actual available project commands.

At minimum, run:

```bash
npm run typecheck
npm run test:unit
npm run build
npm run test:e2e
git diff --check
```

Also run:
- Dependency audit.
- Asset-integrity verification scripts.
- Relevant server integration tests.
- Any additional existing verification commands.

If a command fails:
- Identify the cause.
- Fix it when within scope.
- Rerun the affected tests.
- Report unresolved failures honestly.

Do not weaken existing test assertions to obtain a passing result.

## 16. Final acceptance criteria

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
22. AudioManager architecture and preferences.
23. plinkfx integration and licensing verification.
24. Actual SFX playback in a supported browser.
25. Background music availability and playback.

If background music files are unavailable, mark background music as PENDING APPROVED AUDIO ASSET. Do not treat that alone as a critical release blocker.

Do not mark deployment as PASS unless it has actually been deployed and verified.

## 17. Final report

Provide:

1. Executive summary.
2. Exact files created and modified.
3. Bugs found and fixes applied.
4. Full test results.
5. Browser and viewport coverage.
6. Security findings.
7. Dependency audit findings.
8. Performance findings.
9. Audio integration architecture.
10. plinkfx version and licensing verification.
11. Actual SFX playback results.
12. Background music status.
13. Deployment configuration summary.
14. Remaining limitations.
15. Original asset integrity confirmation.
16. Final Git branch and working-tree status.
17. Exact next steps required from the user, if any.

Conclude with one of these statuses:

- RELEASE READY — all required checks pass and deployment is verified.
- DEPLOYMENT READY — code and configuration pass, but deployment has not been performed.
- RELEASE BLOCKED — one or more critical defects or security issues remain.

Be precise. Distinguish verified behavior from assumptions and untested functionality.

**Stop after Stage 10. Do not add another development stage or expand the game scope.**