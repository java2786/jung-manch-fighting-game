# Stage 3 — Fighter Model, Input and Movement

Date: 2026-12-24  
Status: completed; automated validation passed.

## Architecture

`FighterModel` is the reusable, rendering-independent model for character identity, position, dimensions, velocity, facing, grounded status, movement state, and arena constraints. Both SpoonTail and KettleRonin use it. `PlayerController` maps keyboard input into a small movement input value. `FightingScene` owns scene composition and synchronizes the model to Phaser sprites. The model applies delta-time movement, gravity, jump landing, crouch priority, and horizontal clamping.

The central default movement configuration is in `FighterModel.ts`: speed 320 px/s, jump velocity −760 px/s, gravity 1900 px/s², ground baseline 590 px, and the scene's playable horizontal bounds 96–1184 px. The stationary opponent shares the arena configuration but receives no input updates.

## Controls and animations

Player 1 uses A/D to move, W to jump, and S to crouch. Simultaneous A+D cancels horizontal movement. Jump uses a press edge and is accepted only while grounded. Crouch suppresses horizontal movement while held. Browser focus loss clears held keys.

The scene loads each character's `animations.json`, uses its frame order, frame rates, and loop flags for Idle, Walk, Jump, and Crouch, and loads the referenced processed frame PNGs. Playback changes only when the state changes. Missing metadata or animation definitions are tolerated; a fallback idle frame remains available.

## Validation

- `npm run test:unit`: PASS — 2 test files, 7 tests.
- `npm run test:e2e`: PASS — 1 Playwright test verifies both fighters, metadata-backed animation changes, left/right movement, release stopping, jump/landing, crouch/release, and both arena bounds.
- `npm run typecheck`: PASS — shared, client, and server workspaces.
- `npm run build`: PASS — shared, client, and server production builds.
- The Vite bundle reports the existing Phaser-sized chunk warning (about 1.49 MB minified); the build succeeds.

## Limitations

- Movement uses a compact model with gravity and floor resolution rather than Arcade Physics; this keeps state transitions deterministic and unit-testable for this development stage.
- The floor baseline and horizontal margins are tuned for the current 1280×720 composition.
- Extracted art remains the Stage 2B best-effort processing of preview sheets. Alignment is suitable for this movement environment but is not combat hitbox data.
- No attacks, blocking, AI, second-player controls, combat, or multiplayer are included.

## Manual verification

1. Run `npm run dev:client` and open <http://127.0.0.1:5173>.
2. Confirm the dojo, SpoonTail, and stationary KettleRonin appear.
3. Hold A and D separately; confirm SpoonTail moves and stops when released.
4. Press W; confirm the Jump animation and landing.
5. Hold S; confirm crouch, then release it to return to idle.
6. Hold A and D long enough to reach both arena edges; confirm SpoonTail stays inside the stage.
7. Check the HUD for movement state, facing, and grounded/airborne changes.
