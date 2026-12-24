# Stage 4 — Combat Engine

Date: 2026-12-24  
Status: completed; automated validation passed.

## Architecture and states

`AttackDefinitions.ts` owns attack damage, timing, hitbox, blockability, knockback, and hit stun values. `Combatant` owns health, attack execution/phase, cooldowns, block state, hit-stun time, and one-hit tracking. `CombatEngine` advances both combatants and performs facing-aware rectangle overlap and damage resolution. `FightingScene` coordinates input, animation, HUD, and optional hitbox drawing; it does not contain the damage or overlap rules.

The existing fighter states now include `blocking`, `attack-startup`, `attack-active`, `attack-recovery`, and `hit-reaction` alongside the Stage 3 movement states. Only grounded idle, walking, and crouching fighters may begin an attack. Block and attack are mutually exclusive. Movement is locked while blocking, attacking, or in hit stun. A hit interrupts an attack. There is no KO state or result flow.

Both characters use the same combatant and attack definitions. Attack presentation uses each character's processed metadata for Light Punch, Heavy Punch, Light Kick, Heavy Kick, Special, Block, and Hit.

## Attack configuration

All timings are seconds and are initial tuning values. Cooldown begins when an attack starts and lasts longer than its startup, active, and recovery total.

| Attack | Damage | Startup | Active | Recovery | Cooldown | Hitbox W×H | Offset X/Y | Knockback | Hit stun |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Light Punch | 5 | 0.12 | 0.10 | 0.22 | 0.55 | 88×52 | 18/112 | 34 | 0.24 |
| Heavy Punch | 10 | 0.20 | 0.12 | 0.38 | 0.90 | 104×58 | 20/112 | 58 | 0.32 |
| Light Kick | 7 | 0.16 | 0.12 | 0.30 | 0.75 | 112×48 | 26/78 | 48 | 0.28 |
| Heavy Kick | 12 | 0.24 | 0.14 | 0.42 | 1.10 | 126×58 | 28/86 | 76 | 0.38 |
| Special | 20 | 0.32 | 0.18 | 0.60 | 1.40 | 156×78 | 32/104 | 108 | 0.48 |

Hitbox offsets are measured from the fighter center X and ground Y. The hitbox is mirrored around the fighter when facing left. Hurtboxes are independent of sprite dimensions: 76×108, centered horizontally and bottom-aligned to the ground position. Rectangles use strict overlap, so touching edges alone do not count as a hit.

## Damage and blocking

Health starts at 100 and clamps at zero. Each attack can damage the same target once per execution. A blockable attack against a defender who is grounded, holding block, and facing the attacker deals `ceil(base damage × 0.25)` chip damage. Blocking does not apply hit stun or knockback. All five configured attacks can be blocked. Releasing block returns the fighter to idle.

Unblocked damage causes hit stun and horizontal knockback away from the attacker. Knockback decays during hit stun and the fighter returns to idle when stun expires. Health reaching zero does not trigger a KO or match outcome in this stage.

## Controls

Player 1: A/D move, W jump, S crouch, J light punch, K heavy punch, U light kick, I heavy kick, O special, L block, and H toggles hitbox outlines. Attack keys trigger on a press edge; holding a key does not repeat. The browser test interface can position the training target and set its block or initiate a single attack for deterministic verification. It is a test hook, not AI.

## Validation

- `npm run test:unit`: PASS — 3 test files, 17 tests. Coverage includes attack configuration and phase transitions, cooldown lockout, mirrored hitboxes, overlap and range, one hit per execution, block chip and reaction suppression, hit stun, knockback, health clamping, and invalid state transitions.
- `npm run test:e2e`: PASS — 12 browser tests. Coverage includes all five controls and animations with actual damage, auto-repeat prevention, range rejection, both block directions, hitbox toggle, target combat animation, hit reaction/knockback, and retained Stage 3 movement/jump/crouch/boundary checks.
- `npm run typecheck`: PASS — shared, client, and server workspaces.
- `npm run build`: PASS — shared, client, and server builds. Vite reports a Phaser bundle chunk above its 500 kB warning threshold (about 1.50 MB minified); the production build succeeds.
- `git diff --check`: PASS.

## Limitations

- Timings, damage, hurtboxes, and hitboxes are initial development values, not final balance or frame-perfect combat tuning.
- Collision and knockback use deterministic rectangle and horizontal movement logic, not a general physics engine.
- KettleRonin is stationary unless the deterministic test interface starts an attack or changes its block state. No AI, Player 2 controls, match flow, KO behavior, audio, or multiplayer is included.
- Processed character art retains the Stage 2B preview-sheet extraction limitations documented in `docs/asset-processing.md`.
