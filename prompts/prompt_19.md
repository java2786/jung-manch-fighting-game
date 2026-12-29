# Jung Manch — Remove ENTER / READY Overlay After Match Completion

Act as a senior Phaser 3 and TypeScript game developer.

## Problem

In the local multiplayer game, when a match ends, the Match Complete dialog appears correctly in the centre.

However, the underlying local multiplayer ready-state container remains visible behind it, displaying:

- ENTER
- READY

This creates two overlapping UI layers.

Refer to the supplied screenshot to identify the exact unwanted container.

## Expected behaviour

When the match reaches its completed state:

1. Hide the entire ENTER / READY container.
2. Hide its background panel and all associated text/elements.
3. Keep the Match Complete dialog visible.
4. Keep the game arena, fighters, HUD, health bars, timer, and EX meters visible as currently designed.
5. Do not introduce any additional dark overlay.
6. Ensure the Match Complete dialog remains the primary and only active match-end dialog.

## Implementation instructions

1. Inspect the local multiplayer ready-state UI implementation.
2. Identify the component, Phaser container, DOM element, or scene responsible for ENTER / READY.
3. Trace the match lifecycle and identify the transition to the completed state.
4. Hide or deactivate the ready-state container when the match enters the completed state.
5. Prefer using the existing match-state events or lifecycle rather than adding duplicate state or arbitrary timers.
6. Ensure the container becomes available again when starting a new match or rematch, wherever appropriate.
7. Verify that normal pre-match ready behaviour remains unchanged.
8. Check whether the same container is used by other game modes and avoid regressions.

## Important restrictions

- Do not remove the ENTER / READY feature from the game entirely.
- Do not modify combat logic.
- Do not modify match-end conditions.
- Do not modify the Match Complete dialog.
- Do not modify health bars, timer, round indicators, or EX meters.
- Do not modify character sprites or animations.
- Do not introduce unrelated UI changes.

## Verification

Test these scenarios:

1. Start a local two-player match: ENTER / READY appears as expected.
2. Start the match: ready-state UI behaves as before.
3. Finish the match: ENTER / READY disappears completely.
4. Match Complete dialog remains visible.
5. Select Rematch: ready-state behaviour works correctly for the new match.
6. Return to Menu: existing navigation works.
7. Verify Single Player and Online modes for regressions.

Run relevant tests, TypeScript checks, and production build.

Report the exact files changed and test results.

Do not commit or push automatically.