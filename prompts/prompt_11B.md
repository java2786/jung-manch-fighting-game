# Jung Manch (JM) — Stage 9 Correction and Verification

Act as a senior Phaser 3, TypeScript, Colyseus, and Playwright engineer.

## Context

Stage 9 is partially implemented. The main menu, help screen, audio preferences, local pause, results screen, and server-authoritative online rematch requests have been added.

TypeScript checks, unit tests, and production builds pass. However, browser verification is incomplete.

The most important unresolved defect is:

**After selecting Resume from the local pause overlay, the headless browser test did not observe the match timer advancing.**

Other outstanding issues:
- Phaser readiness is inconsistent in the headless test runner.
- The online browser test reaches room creation but times out before completing the flow.
- HUD, character animations, results, local rematch, responsive UI, online status, and full Stage 1–8 browser regression have not been verified.
- Audio controls and preferences work, but there are no approved audio files, so playback is silent.

Your task is to correct and verify Stage 9. Do not begin Stage 10.

## 1. Preserve existing work

Before making changes:

- Inspect the complete working tree and current branch.
- Preserve all uncommitted Stage 8 and Stage 9 changes.
- Do not reset, clean, stash, or overwrite existing work.
- Do not revert files simply because they are uncommitted.
- Review existing Stage 1–8 implementation and Stage 9 changes before modifying anything.
- Avoid unrelated refactoring.

## 2. Diagnose and fix pause/resume

Investigate the complete pause/resume lifecycle in FightingScene, MatchManager, timer handling, input handling, and the UI overlay.

Verify:

1. Pressing P pauses a local match.
2. The match timer stops advancing.
3. Fighter movement, attacks, AI decisions, hit detection, and other gameplay updates stop.
4. The pause overlay remains interactive.
5. Selecting Resume removes the pause state.
6. The match timer resumes from its previous value rather than restarting.
7. Fighter movement, attacks, and AI behavior resume.
8. Repeated pause/resume cycles do not create duplicate update loops, timers, event listeners, or input handlers.
9. Returning to the menu while paused cleans up the match correctly.
10. A completed match cannot accidentally resume through the pause control.

Important: Determine the actual cause of the timer defect. Do not simply change the Playwright wait duration or weaken the assertion.

Inspect whether Phaser Scene pause/resume, custom update loops, timers, browser visibility handling, and MatchManager state are consistent.

Use the existing architecture and fix the underlying lifecycle issue.

## 3. Stabilize Phaser browser-test readiness

Investigate why Phaser readiness is inconsistent in Playwright.

Implement a deterministic, testable readiness mechanism based on actual game initialization.

Requirements:

- Do not rely on arbitrary fixed delays as the primary readiness mechanism.
- Expose a stable readiness signal only after the required scene and game state are initialized.
- Ensure tests wait for that signal before interacting.
- Handle page reloads and scene transitions correctly.
- Avoid exposing unnecessary production internals solely for testing.
- Keep existing gameplay behavior unchanged.

Add or update Playwright tests to verify that the game is genuinely ready before testing menu navigation, combat, pause/resume, and match results.

## 4. Stabilize online two-player browser tests

Investigate the timeout after room creation.

Use two independent browser contexts and verify the actual end-to-end workflow:

1. Player 1 opens Online Match.
2. Player 1 creates a private room.
3. Player 2 joins using the room code.
4. Both players see the correct lobby state.
5. Both players can set readiness.
6. The match starts only after both players are ready.
7. Both clients receive consistent authoritative match state.
8. Both clients can play and cause valid server-authoritative combat.
9. Both clients can request a rematch.
10. Rematch starts only after both players agree.
11. Cancellation works correctly.
12. A player leaving during the rematch flow is handled safely.

Diagnose whether the timeout is caused by:
- Phaser readiness;
- WebSocket connection timing;
- room creation/joining;
- lobby state synchronization;
- readiness events;
- client navigation;
- test selectors;
- server lifecycle;
- or another actual defect.

Fix the cause. Do not replace real integration tests with mocks.

Use deterministic synchronization and meaningful failure diagnostics.

## 5. Verify local gameplay and results

Add or update browser tests covering:

- Single Player mode.
- Local Two Player mode.
- Player movement and jumping.
- Attacks, blocking, and health changes.
- Match countdown.
- Timer progression.
- KO and timeout outcomes.
- Result screen and winner/draw presentation.
- Local rematch.
- Return to menu.
- Pause and resume.

Verify that the HUD displays the correct player health, timer, and match state.

Verify that SpoonTail and KettleRonin animations work with the existing processed assets.

Do not replace or regenerate original artwork.

## 6. Audio status

The audio preferences currently work, but the project has no approved audio files.

Do not download copyrighted music or sound effects. Do not generate placeholder audio and claim that production playback is complete.

Inspect AudioManager and verify:

- music and effects volume settings;
- mute behavior;
- persistence;
- audio initialization after user interaction;
- handling of unavailable audio files;
- graceful behavior when assets are missing;
- cleanup when scenes change.

If the implementation is ready but assets are unavailable, retain the integration and document the exact missing asset requirements.

Mark audio playback as pending approved audio assets. Do not falsely mark it as complete.

## 7. Responsive and regression verification

Verify the interface at representative viewport sizes:

- Desktop: 1440 × 900
- Laptop: 1280 × 720
- Tablet: 768 × 1024
- Narrow viewport: 390 × 844

Check menu, help, audio settings, HUD, pause overlay, and results screen for overflow, clipping, inaccessible controls, and layout breakage.

Run the existing Stage 1–8 tests as well as the Stage 9 tests.

Do not remove or weaken earlier test coverage to make the suite pass.

## 8. Performance and code quality

Inspect the current Vite bundle warning (approximately 1.67 MB minified).

Determine whether a safe improvement is possible without destabilizing the game.

Do not introduce a large refactor merely to remove the warning. If code splitting is safe and useful, implement and verify it. Otherwise document the warning and its cause.

Run:
- npm run typecheck
- npm run test:unit
- npm run build
- npm run test:e2e
- git diff --check

If the project uses additional test commands, inspect package.json and run the relevant existing commands.

## 9. Documentation

Update:
- docs/stage-9.md
- README.md

Document:
- pause/resume lifecycle;
- browser readiness mechanism;
- online two-player verification;
- results and rematch verification;
- responsive verification;
- audio integration status and missing approved assets;
- any remaining limitations.

Keep the documentation consistent with actual implementation and test evidence.

## 10. Scope restrictions

Do not:
- start Stage 10;
- add new characters or arenas;
- redesign the game;
- add accounts, databases, leaderboards, payments, advertisements, voice chat, or general chat;
- introduce mobile touch controls;
- replace original artwork;
- change the authoritative online combat architecture;
- remove existing Stage 1–8 functionality;
- claim tests passed when they did not.

## 11. Completion report

At the end, provide a precise report containing:

1. Root cause of the pause/resume timer defect.
2. Exact files changed and why.
3. Phaser readiness issue and its resolution.
4. Online two-player browser test results.
5. Pause/resume browser test results.
6. Local gameplay and result verification.
7. Responsive viewport verification.
8. Audio status, explicitly distinguishing integration from actual playback.
9. Unit, Playwright, typecheck, and build results.
10. Remaining warnings and limitations.
11. Confirmation that original artwork is unchanged.
12. Git working-tree status.

Use PASS, FAIL, or NOT TESTED for each acceptance criterion.

If a test still fails, report the actual failure and its evidence. Do not hide it, weaken the assertion, or claim completion.

**Stop after Stage 9 correction and verification. Do not start Stage 10.**