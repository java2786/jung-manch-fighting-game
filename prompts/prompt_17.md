# Jung Manch — Implement Professional Fighting Game HUD

Act as a senior Phaser 3 game UI engineer and frontend game developer.

## Objective

Redesign the existing Jung Manch fighting-game match interface to achieve a professional arcade fighting-game HUD inspired by the supplied reference image.

The reference image is a visual target for layout, composition, hierarchy, and presentation.

Do not copy its characters or artwork. Preserve Jung Manch's existing SpoonTail and KettleRonin characters, assets, animations, combat system, and visual identity.

## 1. Mandatory project inspection

Before implementation:

1. Inspect the complete existing project structure.
2. Identify the Phaser scenes responsible for active matches.
3. Locate the existing health, damage, round, timer, EX/special meter, and player state implementations.
4. Identify how Player 1 and Player 2 are represented in local multiplayer, AI mode, and online multiplayer.
5. Inspect existing character assets and determine whether suitable portrait images can be extracted or reused.
6. Identify the current HUD implementation and its rendering technology.

Do not introduce duplicate game state or a second health/timer implementation.

Use existing game state as the single source of truth.

## 2. Top HUD layout

Create a professional fighting-game HUD with the following arrangement.

### Player 1 — Left side

- P1 label in the upper-left corner.
- Character portrait at the far left.
- SpoonTail name displayed prominently.
- Horizontal health bar extending toward the screen centre.
- Numeric health display, for example 820 / 1000.
- Three round-win indicators below the health bar.

### Player 2 — Right side

Mirror the Player 1 layout.

- P2 label in the upper-right corner.
- KettleRonin portrait at the far right.
- KettleRonin name.
- Health bar extending toward the screen centre.
- Numeric health display.
- Three round-win indicators.

Both HUD sections must be symmetrical.

## 3. Health bar behaviour

Implement a professional fighting-game health bar.

Requirements:

- Maximum health must come from the existing fighter configuration.
- Health must update immediately when damage is applied.
- Player 1 health decreases from right to left.
- Player 2 health decreases from left to right.
- Use a green-to-yellow-to-red health presentation.
- Use smooth transitions when health decreases.
- Support low-health visual emphasis without excessive flashing.
- Display current health and maximum health.
- Never hardcode example values such as 820 or 650.

The health bar must accurately reflect actual combat state.

## 4. Character portraits

Use existing SpoonTail and KettleRonin assets.

Requirements:

- Display a large circular or suitably framed character portrait.
- Reuse existing artwork or derive a portrait from an existing character asset.
- Maintain consistent portrait dimensions.
- Use suitable borders, shadows, and clipping.
- Do not create replacement characters.
- Do not modify original sprite sheets or animation frames.
- Avoid stretching or distorting character artwork.

## 5. Match timer

Position a large countdown timer at the top centre.

Requirements:

- Display the actual match countdown.
- Use prominent arcade-style typography.
- Add a visually distinctive frame or panel.
- Use a warning state when time is running low.
- Ensure the timer stops and resumes correctly with match pause/resume.
- Ensure it remains synchronized with existing authoritative game state where applicable.

## 6. Round indicator

Display the current round and total rounds beneath the timer.

Example: ROUND 1 / 3.

Requirements:

- Update automatically when a new round starts.
- Reflect the actual match configuration.
- Show round wins using the indicators below each health bar.
- Preserve the existing match flow and win conditions.

## 7. EX meter / Special meter

Add a horizontal EX meter at the bottom-left for Player 1 and bottom-right for Player 2.

Requirements:

- Mirror the layout.
- Use a blue energy presentation.
- Update according to existing special meter or energy state.
- Display the actual available energy.
- Connect the meter to the existing special attack rules.
- Do not invent a second energy system.
- If the current game does not have an implemented EX meter, inspect the existing special attack mechanics and report the missing functionality instead of inventing gameplay rules.

## 8. Visual design

Target a polished arcade fighting-game appearance.

Use:

- Dark metallic HUD frames.
- Strong contrast.
- Clean typography.
- Layered borders and subtle shadows.
- Rounded or angular arcade-style panels.
- Green health bars.
- Blue EX meters.
- Gold/yellow timer accents.
- Consistent spacing and alignment.

The game arena and fighters must remain the visual focus.

The HUD must not obstruct fighters, attacks, hit effects, or important arena elements.

Do not add unrelated decorative elements.

## 9. Responsive layout

Support:

- Desktop screens.
- MacBook display resolutions.
- 16:9 gameplay.
- Other common browser viewport sizes.

Requirements:

- Keep both player HUD sections symmetrical.
- Keep the timer centred.
- Prevent HUD overlap.
- Scale typography and panels proportionally.
- Ensure portraits remain visible.
- Do not reduce the playable arena unnecessarily.

## 10. Game modes and compatibility

The new HUD must work with:

- Single Player vs AI.
- Local Two Player.
- Online multiplayer.
- Existing pause/resume flow.
- Round transitions.
- Match results.
- Rematch.

For online multiplayer, use the existing synchronized state. Do not create client-side health or timer authority.

## 11. Architecture and implementation quality

- Reuse existing components wherever possible.
- Keep presentation separate from combat logic.
- Avoid duplicating game state.
- Avoid unnecessary dependencies.
- Clean up Phaser event listeners when scenes are destroyed.
- Avoid memory leaks.
- Avoid introducing polling loops when existing events or update mechanisms are appropriate.
- Preserve existing keyboard and controller input behaviour.
- Do not modify fighter physics, hitboxes, combat balance, or animations.

## 12. Testing and verification

After implementation:

1. Run TypeScript checks.
2. Run unit tests.
3. Run existing end-to-end tests.
4. Run production build.
5. Run git diff --check.

Verify:

- Health bars update correctly for both players.
- Health decreases in opposite directions.
- Timer updates and pauses correctly.
- Round indicators update correctly.
- EX meters reflect actual game state.
- HUD works in every supported game mode.
- HUD remains aligned at different screen sizes.
- Existing combat and match functionality remain unchanged.

Add or update tests where appropriate.

## 13. Final report

Provide:

1. Files created and modified.
2. HUD architecture and rendering approach.
3. How each HUD element connects to existing game state.
4. Tests executed and results.
5. Any missing gameplay functionality.
6. Any remaining visual limitations.
7. Manual testing instructions.

Do not commit or push changes automatically.

## Strict restrictions

- Do not create new character artwork.
- Do not replace existing sprites.
- Do not modify original sprite sheets.
- Do not change gameplay mechanics.
- Do not change fighter dimensions or positions.
- Do not change combat balance.
- Do not remove existing features.
- Do not use hardcoded sample health, timer, or round values.
- Do not claim success for features that have not been implemented and tested.

First inspect, then implement the complete HUD as one cohesive feature.