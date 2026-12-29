# Jung Manch — Fix Match Complete Screen Background Overlay

Inspect the existing match-completion screen implementation and fix its visual presentation.

## Current problem

When a match ends, the Match Complete dialog appears in the centre, but the entire game behind it becomes dark, blurred, and almost black.

The current CSS includes:

```css
#game-menu-root:not([hidden]) {
  background: linear-gradient(
    135deg,
    rgb(8 15 28 / 90%),
    rgb(12 22 38 / 83%)
  );
  backdrop-filter: blur(5px);
}
```

I do not want this dark full-screen background.

## Expected result

When a match ends:

1. Keep the complete game scene visible behind the dialog.
2. Do not apply a black, dark, or opaque background across the viewport.
3. Remove the backdrop blur.
4. Keep the Match Complete dialog centred and visually prominent.
5. Preserve the existing dialog styling, typography, borders, buttons, and layout.
6. Maintain readability using the dialog's own background, border, and shadow rather than darkening the entire game.

## Implementation instructions

1. Locate the CSS and component responsible for `#game-menu-root`.
2. Inspect whether this root element is shared by pause, match-complete, and other menu states.
3. Remove or override the full-screen gradient and backdrop blur for the match-complete state.
4. Ensure the root overlay itself does not introduce an unwanted dark background.
5. Keep the dialog panel's existing dark styling if required for readability.
6. Preserve click handling, button interactions, visibility state, keyboard behaviour, and match lifecycle.
7. Do not modify the game arena, fighters, HUD, health bars, timer, EX meter, or combat logic.
8. Do not introduce unrelated CSS changes.

## Verification

Test the following:

- Match running: no visual regression.
- Match complete: full game scene remains visible without a dark overlay or blur.
- Rematch: works correctly.
- Return to Menu: works correctly.
- Pause/resume: unchanged.
- Responsive layouts: dialog remains correctly positioned.

Run the relevant tests and production build.

Report the exact files modified and verification results.

Do not commit or push automatically.