# Stage 5 — Match Flow and Computer Opponent

Date: 2026-12-24  
Status: completed; automated validation passed.

## Match state machine

`MatchManager` owns `READY → COUNTDOWN → FIGHTING → PLAYER_WON | OPPONENT_WON | DRAW`. Enter starts from READY and starts a fresh rematch after a result. The rematch resets fighters and AI before entering the normal countdown. Escape resets any state to READY. Movement, AI decisions, attack phases, collisions, damage, and match time update only during FIGHTING; the result transition occurs once.

Match duration defaults to 90 seconds because SPEC.md and GAME_DESIGN.md require a configurable timer but do not specify a duration. The countdown defaults to three seconds. Knockout takes priority over timer expiry. Simultaneous zero health is a draw. On timeout, remaining health decides the winner, with equal health resulting in a draw. Health bars and timer are drawn from the combatants and match manager state.

## AI architecture and behavior

`AIController` is independent from `FightingScene` and uses the existing `FighterModel`, `Combatant`, attack definitions, and combat engine. Its states are APPROACH, MAINTAIN_DISTANCE, ATTACK, BLOCK, and RECOVER. It updates facing each fighting frame, approaches when beyond its maximum approach distance, retreats below its minimum distance, and otherwise holds or enters attack range.

The default AI values are configurable in `DEFAULT_AI_CONFIG`:

- Preferred attack distance: 145 px.
- Minimum approach distance: 104 px; maximum approach distance: 190 px.
- Decision interval: 0.20 s; initial reaction delay: 0.32 s.
- Attack probability per eligible decision: 0.72.
- Block probability during a noticed player attack: 0.18.
- Block duration: 0.38 s.
- Attack weights: Light Punch 0.35, Heavy Punch 0.12, Light Kick 0.27, Heavy Kick 0.18, Special 0.08.

Attack candidates must be in configured horizontal range and ready by cooldown/state rules. Weighted choices mean Special is uncommon. The injected random callback is deterministic in unit tests; the scene uses a resettable seeded source. The AI does not make decisions while a match is outside FIGHTING. Both fighters are kept at least 94 px apart, and the initial side ordering prevents them from passing through each other.

## Reset behavior

Rematch restores both fighters to their initial positions and facing, full health, idle/grounded states, zero velocities, empty attack phases and cooldowns, and cleared hit tracking. It resets match time, prior hit events, AI decision/reaction/block timers, AI state, seeded random sequence, and hitbox visualization. Escape uses the same reset and returns to READY.

## Validation

- `npm run test:unit`: PASS — 4 test files, 27 tests. Coverage includes match states, timer/KO/draw rules, single result transition, reset, AI approach and distance maintenance, facing, weighted attack variety, cooldown/state restrictions, blocking, deterministic random injection, and AI stop/reset.
- `npm run test:e2e`: PASS — 18 browser tests. Coverage includes the countdown, AI approach and actual damage, both KO results, timeout winner/draw, health bars, result input lockout, rematch reset, Escape reset, and retained Stage 3 movement and Stage 4 combat flows.
- `npm run typecheck`: PASS — shared, client, and server workspaces.
- `npm run build`: PASS — shared, client, and server builds. Vite reports a Phaser bundle chunk above its 500 kB warning threshold (about 1.51 MB minified); the production build succeeds.
- `git diff --check`: PASS.
- No original or processed artwork files were modified.

## Limitations

- This is a basic rule-based opponent with one configurable difficulty profile; there is no difficulty menu or AI learning.
- The 90-second duration and AI values are initial tuning choices.
- Match result presentation is a development overlay. There are no multiple rounds, character selection, audio, pause state, local multiplayer, online multiplayer, or deployment changes.
- KettleRonin and SpoonTail still use the processed Stage 2B preview-derived frames documented in `docs/asset-processing.md`.
