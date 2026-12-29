# JUNG MANCH (JM) – CODEX PROMPT 05
## Stage 3: Fighter Model, Input and Movement

Act as a Senior Phaser 3 Game Developer and TypeScript Game Architecture Engineer.

Stage 1 and Stage 2 are completed.

Your task is to implement Stage 3 – Fighter Model, Input and Movement.

The objective is to transform the current asset preview into a basic fighting-game environment where a player can control a character and test its movement and animations.

Read these documents first:

- AGENTS.md
- SPEC.md
- GAME_DESIGN.md
- ART_GUIDELINES.md
- IMPLEMENTATION_PLAN.md
- docs/asset-audit.md
- docs/asset-processing.md

Follow the existing architecture and technology stack. Reuse the existing assets and metadata.

Do not restart the project or redesign its architecture.

## 1. Fighter Architecture

Create a reusable Fighter model/entity using Phaser 3 and TypeScript.

It should support:

- Character identity.
- Position and dimensions.
- Horizontal movement.
- Jumping.
- Crouching.
- Facing direction.
- Grounded state.
- Current movement state.
- Animation playback.
- Movement boundaries.

The same Fighter implementation must support both SpoonTail and KettleRonin.

Avoid character-specific movement logic unless genuinely required by their design.

## 2. Character Animation Integration

Use the existing processed assets and animation metadata.

Integrate these movement animations:

- Idle
- Walk
- Jump
- Crouch

Requirements:

- Load animation definitions from existing metadata wherever practical.
- Do not unnecessarily duplicate animation frame definitions.
- Use the correct frame rates and loop settings.
- Switch animations automatically based on fighter state.
- Prevent unnecessary animation restarts during continuous movement.
- Return to Idle when no movement input is active.
- Handle missing animation metadata safely.

Do not implement attack animations or combat behaviour in this stage.

## 3. Player Input

Implement keyboard controls for Player 1.

Use the existing GAME_DESIGN.md controls if they are defined.

If controls are not defined, use:

- A: Move left.
- D: Move right.
- W: Jump.
- S: Crouch.

Requirements:

- Smooth horizontal movement.
- Responsive keyboard input.
- No repeated jumping while already airborne.
- Proper release handling.
- Crouch state while the crouch key is held.
- Movement must stop when horizontal input is released.

Do not implement Player 2 controls or local multiplayer yet.

## 4. Movement and Physics

Implement basic fighting-game movement.

Requirements:

- Horizontal movement.
- Jumping with gravity.
- Ground collision.
- Arena movement boundaries.
- Consistent ground positioning.
- Facing direction toward the opponent.
- Correct grounded and airborne states.
- No movement outside the playable arena.

Use Phaser Arcade Physics if appropriate.

Do not introduce another physics engine.

Keep movement speed, jump velocity, gravity and other tunable values in a central configuration rather than scattering magic numbers throughout the code.

Do not implement attacks, hitboxes, damage or knockback.

## 5. Basic Fighting Environment

Replace the current static asset preview as the primary development experience with a basic fighting environment.

Display:

- Dojo arena.
- Two fighters.
- SpoonTail as Player 1.
- KettleRonin as a stationary training opponent.

Player 1 must be controllable.

The second fighter should remain stationary, facing Player 1.

This is only a movement-development environment.

Do not implement AI or Player 2 controls.

Ensure both characters render at an appropriate and visually consistent scale.

Use the existing arena and character assets.

Do not generate new artwork.

## 6. Movement State Management

Implement a clear state model.

At minimum:

- Idle
- Walking
- Jumping
- Crouching

Ensure invalid combinations are prevented.

For example:

- A fighter cannot be grounded and airborne simultaneously.
- A fighter cannot initiate another jump while already airborne.
- Walking animations should not play while crouching.
- Idle should not override an active jump.

Keep the design extensible for future combat states.

Do not build the complete combat state machine yet.

## 7. Development Interface

Display a minimal development HUD containing:

- Player 1 character name.
- Current movement state.
- Facing direction.
- Grounded/airborne status.
- Control instructions.

This HUD is for development and verification, not the final production interface.

Keep the dojo arena and characters visually prominent.

## 8. Testing

Add meaningful automated tests.

Unit tests should cover:

- Initial fighter state.
- Movement state transitions.
- Left and right movement.
- Jump initiation.
- Prevention of repeated airborne jumps.
- Crouch behaviour.
- Return to idle.
- Arena boundary constraints.

Playwright tests should verify:

- Fighting environment loads.
- Both characters render.
- Player 1 can move left and right.
- Player 1 can jump.
- Player 1 can crouch.
- Movement stops when input is released.
- Fighter remains within arena boundaries.

Use deterministic test instrumentation where necessary.

Do not rely only on screenshots or canvas visibility to claim movement works.

## 9. Code Quality

Requirements:

- Strict TypeScript.
- Reusable fighter implementation.
- Clear separation of input, movement and rendering responsibilities.
- No unnecessary dependencies.
- No duplicate character-specific implementations.
- No weakening of existing tests.
- Preserve Stage 1 and Stage 2 functionality where appropriate.

## 10. Documentation

Update README.md with the current development controls and instructions to run the fighting environment.

Create or update a concise Stage 3 implementation report under docs/.

Document:

- Fighter architecture.
- Movement configuration.
- Input mapping.
- Animation integration.
- Tests and results.
- Known limitations.

## 11. Acceptance Criteria

Stage 3 is complete when:

1. Both characters appear in the dojo arena.
2. SpoonTail is controllable.
3. KettleRonin remains a stationary opponent.
4. Walking animations work.
5. Jump animation and physics work.
6. Crouching works.
7. Ground collision works.
8. Arena boundaries work.
9. Facing direction is correct.
10. Movement states are displayed correctly.
11. Unit tests pass.
12. Playwright movement tests pass.
13. TypeScript checks pass.
14. Production builds pass.

## 12. Strict Scope Restrictions

Do not implement:

- Punching or kicking.
- Attack hitboxes.
- Blocking mechanics.
- Damage or health.
- Knockback.
- Match timer.
- KO or victory conditions.
- Computer opponent AI.
- Local multiplayer.
- Online multiplayer.
- Character selection menus.
- Final game UI.

These belong to later stages.

Complete Stage 3 only.

At completion, provide:

- Files created and modified.
- Fighter architecture summary.
- Controls implemented.
- Tests and results.
- Build results.
- Known limitations.
- Instructions to run and manually verify the fighting environment.

Stop and wait for the next task.

**Primary objective: Deliver a working fighting-game movement foundation using the existing SpoonTail and KettleRonin assets, without expanding beyond Stage 3.**