# JUNG MANCH (JM) – CODEX PROMPT 06
## Stage 4: Combat Engine – Attacks, Hitboxes, Blocking and Damage

Act as a Senior Fighting Game Engineer and Phaser 3 / TypeScript Architect.

Stages 1, 2 and 3 are completed.

Implement Stage 4 – Combat Engine using the existing fighter architecture and processed character assets.

Read:
- AGENTS.md
- SPEC.md
- GAME_DESIGN.md
- ART_GUIDELINES.md
- IMPLEMENTATION_PLAN.md
- docs/stage-3.md
- docs/asset-processing.md

Do not restart or redesign the existing project. Extend the existing FighterModel and FightingScene architecture.

### 1. Combat architecture

Create a reusable combat system that supports both SpoonTail and KettleRonin.

Separate responsibilities appropriately:

- Attack definitions and configuration.
- Combat state management.
- Hitbox generation and collision detection.
- Damage calculation.
- Blocking.
- Hit reactions and knockback.

Keep the implementation deterministic and testable.

Avoid placing all combat logic inside FightingScene.

### 2. Attack system

Implement these attacks:

| Attack | Damage |
|---|---:|
| Light Punch | 5 |
| Heavy Punch | 10 |
| Light Kick | 7 |
| Heavy Kick | 12 |
| Special | 20 |

Use these values from SPEC.md unless the existing authoritative documentation specifies otherwise.

Each attack must define:

- Attack identifier.
- Damage.
- Startup duration.
- Active duration.
- Recovery duration.
- Hitbox dimensions and offset.
- Whether blocking can reduce its damage.
- Corresponding character animation.

Keep attack timings and hitbox values in a central configuration.

Choose reasonable initial timings and document them as tunable gameplay values. Do not spend time attempting final balance.

### 3. Keyboard controls

Preserve existing movement controls:

- A: Move left.
- D: Move right.
- W: Jump.
- S: Crouch.

Add:

- J: Light Punch.
- K: Heavy Punch.
- U: Light Kick.
- I: Heavy Kick.
- O: Special.
- L: Block.

These are Player 1 development controls.

Prevent repeated attacks from being triggered every frame while a key remains held.

Use press-edge detection where appropriate.

### 4. Attack state machine

Introduce combat states that integrate with the existing movement states.

At minimum support:

- Idle.
- Walking.
- Jumping.
- Crouching.
- Blocking.
- Attack startup.
- Attack active.
- Attack recovery.
- Hit reaction.

Enforce valid transitions.

Requirements:

- A fighter cannot initiate multiple attacks simultaneously.
- An attack must complete its startup, active and recovery phases.
- An attack cannot deal damage repeatedly to the same target during one attack unless explicitly configured.
- Movement restrictions during attacks must be handled consistently.
- Blocking must prevent or reduce incoming damage according to the combat rules.
- A fighter cannot attack while in a hit reaction.
- State transitions must not interrupt an active attack incorrectly.

Keep the design extensible for future AI and multiplayer.

### 5. Hitbox and collision system

Implement a basic 2D fighting-game hitbox system.

Requirements:

- Hitboxes must follow the fighter's facing direction.
- Attack range and hitbox offsets must be configurable.
- Detect overlap between an active attack hitbox and the opponent's hurtbox.
- Prevent attacks from hitting targets outside their range.
- Ensure each attack can register its intended hit only once.
- Remove or deactivate hitboxes after the active phase.
- Visualize hitboxes in development mode when enabled.

Use Phaser geometry or simple deterministic rectangle collision calculations.

Do not introduce a physics engine solely for hit detection.

### 6. Damage and knockback

Implement:

- Damage application.
- Health reduction.
- Hit reaction state.
- Knockback based on attack configuration.
- Temporary hit stun.
- Protection against repeated damage from the same attack.

Use the initial health value of 100 from SPEC.md.

Health should be stored in the fighter/combat model, not directly in UI elements.

Prevent health from falling below zero.

Do not implement KO screens or victory conditions in this stage.

### 7. Blocking

Implement a functional block mechanic.

Requirements:

- Holding L enters the blocking state when the fighter is eligible.
- Blocking must be represented visually through the available Block animation.
- Blocking should reduce incoming damage according to a configurable rule.
- A blocked attack should not produce the normal hit reaction.
- Blocking should not allow attacking simultaneously.
- Blocking should respect hit stun and attack recovery restrictions.

Document the selected block-damage rule.

### 8. Combat animations

Use the existing processed character animations:

- Light Punch.
- Heavy Punch.
- Light Kick.
- Heavy Kick.
- Special.
- Block.
- Hit.

Both characters must support the same combat architecture.

Use the existing animation metadata.

Do not regenerate or replace artwork.

If an animation is missing or unsuitable, report it rather than inventing new frames.

### 9. Fighting environment

Update the current dojo environment so:

- SpoonTail remains Player 1.
- KettleRonin becomes a controllable development training target for combat testing through a deterministic test interface, not a second keyboard player.
- Player 1 can perform all five attacks.
- Attacks can hit KettleRonin.
- Blocking can be tested.
- Health values can be inspected through a development HUD.
- Hitboxes can be visualized through a development toggle.

For automated tests, provide deterministic instrumentation to configure the opponent's state and inspect combat results.

Do not implement computer opponent AI.

### 10. Automated tests

Add unit tests for:

- Attack configuration.
- Attack startup, active and recovery phases.
- Attack cooldowns.
- Hitbox positioning and facing.
- Collision detection.
- Damage application.
- One-hit-per-attack protection.
- Blocking and damage reduction.
- Hit stun.
- Knockback.
- Health clamping.
- Invalid combat state transitions.

Add Playwright tests verifying:

- Attack controls trigger the correct attack.
- Attack animations play.
- Hitboxes can hit the opponent.
- Damage is applied correctly.
- Blocking works.
- Hit reactions occur.
- Repeated key holding does not cause uncontrolled repeated attacks.

Tests must verify actual combat state and health changes, not merely canvas visibility or button presses.

### 11. Documentation

Create `docs/stage-4.md`.

Document:

- Combat architecture.
- Attack configurations.
- Attack timings.
- Hitbox design.
- Damage rules.
- Blocking rules.
- State transitions.
- Test coverage.
- Known limitations.

Update README.md with the development combat controls.

### 12. Acceptance criteria

Stage 4 is complete when:

1. All five attacks can be triggered.
2. Attack animations play correctly.
3. Hitboxes follow fighter facing direction.
4. Valid hits register damage.
5. Invalid hits do not register damage.
6. Each attack registers damage only as configured.
7. Blocking works.
8. Hit reactions and knockback work.
9. Attack recovery prevents immediate repeated attacks.
10. Both characters support the combat system.
11. Unit tests pass.
12. Playwright combat tests pass.
13. TypeScript checks pass.
14. Production builds pass.

### 13. Strict scope restrictions

Do not implement:

- Computer opponent AI.
- Match timer.
- KO and victory screens.
- Rematch.
- Character selection.
- Local multiplayer.
- Online multiplayer.
- Lobby or room codes.
- Final production UI.
- Audio.

These belong to later stages.

Complete Stage 4 only.

At completion, provide:
- Files created and modified.
- Combat architecture summary.
- Attack configuration and timings.
- Damage and blocking rules.
- Test results.
- Build results.
- Known limitations.
- Instructions for manual combat verification.

Stop and wait for the next task.

**Primary objective: Make Jung Manch a functioning fighting game at the combat-mechanics level, using the existing two characters and architecture without expanding beyond Stage 4.**