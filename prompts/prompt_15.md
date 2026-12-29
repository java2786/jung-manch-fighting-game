# Jung Manch — Fighter Size and Health Bar Visual Refinement

Act as a Senior Phaser 3 Game UI Engineer and Frontend Visual Design Specialist.

## Objective

Improve the visual presentation of the existing Jung Manch fighting game.

The current SpoonTail and KettleRonin characters appear too small relative to the arena. The health bars also look like basic rectangular bars with a dark/black background.

Use the two user-provided screenshots as visual references:

- Screenshot 1: Current Jung Manch gameplay. This is the actual implementation to improve.
- Screenshot 2: Visual reference for larger fighters and professional fighting-game health bar presentation.

The objective is to improve the visual appearance without creating or replacing any game assets.

## 1. Strict Asset Preservation

This requirement is mandatory.

- Use the exact existing SpoonTail and KettleRonin sprite images.
- Use the exact existing animation frames and animation definitions.
- Do not generate new sprites.
- Do not redraw, regenerate, replace or modify character artwork.
- Do not introduce new character images.
- Do not modify sprite sheets, atlases, extracted frames or asset-processing scripts.
- Do not change animation ordering or frame selection.
- Do not change the original source assets.
- Pixelation or reduced visual quality caused by enlarging existing sprites is acceptable.

The existing characters must remain visually identical, only rendered larger.

## 2. Increase Fighter Display Size

The current fighters occupy too little vertical space in the gameplay viewport.

Increase the visible display height of both fighters substantially.

Visual target:

- Fighters should become a dominant visual element in the arena.
- Both characters should have comparable perceived heights.
- Maintain their original aspect ratios.
- Do not stretch characters horizontally or vertically.
- Preserve the existing ground baseline.
- Keep both fighters fully visible within the gameplay viewport.
- Avoid clipping heads, feet, hats, weapons or character accessories.
- Maintain appropriate distance between the two fighters.
- Ensure fighters remain appropriately positioned during movement, jumping, crouching, attacking, blocking and special attacks.

Use the second screenshot as a reference for the relative visual prominence of the fighters, not as an exact pixel measurement.

Do not change movement speed, physics, collision behaviour, attack ranges, hitboxes, damage, knockback or gameplay balance merely to achieve the visual change.

## 3. Redesign Health Bars

Redesign the health bars to resemble modern arcade fighting-game HUDs.

Current problem:
- Heavy dark/black rectangular backgrounds.
- Health presentation looks basic.
- Health bars do not feel visually integrated with the game interface.

Required appearance:

- Remove the prominent black background/container appearance.
- Use a clean, colourful health bar presentation.
- Use green for healthy portions and red for depleted/damaged portions, with a visually smooth transition if supported by the existing implementation.
- Use subtle borders, highlights and shadows where appropriate.
- Make the health bars visually prominent and easy to read.
- Keep player names clearly visible.
- Preserve the existing health values and their relationship to actual gameplay health.
- Health must decrease and increase correctly according to the existing game logic.
- Support both players independently.
- Preserve correct orientation and alignment for P1 and P2.
- Keep the timer visually central and readable.
- Maintain the existing HUD information and functionality.

Use the second screenshot as a visual reference for health bar proportions, colour treatment and overall composition.

Do not introduce new gameplay mechanics such as rounds, EX meters or additional health systems just because they appear in the reference image.

## 4. CSS-Only Constraint

I want visual styling changes only.

First inspect the current rendering architecture and determine whether the fighters and health bars are HTML/CSS elements or Phaser-rendered elements inside the game canvas.

- If the relevant elements are DOM-rendered, implement the changes through existing CSS and markup styling only where necessary.
- If the fighters or health bars are rendered inside the Phaser canvas, do not pretend that CSS can independently resize or restyle them.
- Do not scale the entire canvas to make individual fighters appear larger.
- Do not modify TypeScript, JavaScript, Phaser scene logic, sprite configuration, game mechanics or asset files.
- If the requested changes cannot technically be achieved through CSS alone, STOP and provide a precise explanation of the minimum non-CSS changes that would be required. Wait for my approval before implementing those changes.

Do not silently violate the CSS-only requirement.

## 5. Responsive Layout

Verify the visual result at:

- 1440 × 900
- 1280 × 720
- 768 × 1024
- 390 × 844

Ensure:

- Fighters remain visible.
- Health bars do not overlap.
- Timer remains readable.
- Player names remain readable.
- HUD does not cover important gameplay areas.
- No horizontal overflow or unwanted clipping occurs.

## 6. Regression Requirements

Preserve all existing functionality:

- Single Player vs AI.
- Local Two Player.
- Online Two Player.
- Fighter movement and jumping.
- Crouching.
- Punch and kick attacks.
- Special attacks.
- Blocking.
- Health reduction.
- Countdown and match timer.
- Match results and rematch.
- Pause and resume.
- Audio preferences and sound effects.

Do not modify unrelated features.

## 7. Visual Verification

After implementation:

1. Run the relevant existing checks.
2. Launch the game.
3. Capture screenshots of actual gameplay.
4. Compare the result against the supplied visual references.
5. Verify both fighters are visibly larger.
6. Verify the health bars no longer have the prominent black background appearance.
7. Verify both players' health values update correctly.
8. Verify the visual changes do not break gameplay.

Do not claim success based only on CSS inspection. Use actual browser screenshots.

## 8. Final Report

Report:

- Files changed.
- Exact CSS properties changed.
- Whether all changes were CSS-only.
- Whether existing sprite assets and animation frames remained untouched.
- Before/after fighter display dimensions, if measurable.
- Health bar design changes.
- Responsive viewport verification.
- Tests executed and results.
- Screenshots of the updated gameplay.

If CSS-only implementation is technically impossible, report the limitation and stop without making non-CSS changes.

The priority is to make Jung Manch look like a proper arcade fighting game while preserving the exact existing character artwork and gameplay.