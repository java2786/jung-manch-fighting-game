# Stage 6 — Local Two-Player Mode

Date: 2026-12-24  
Status: completed; automated validation passed.

## Modes and selection

The READY overlay selects **Single Player** with `1` or **Local Two Player** with `2`; `Enter` starts the selected mode. The choice is ignored outside READY. Escape resets the match and returns to READY. Enter after a result resets both fighters and starts a rematch in the selected mode.

Single Player assigns SpoonTail to Player 1 and KettleRonin to the existing AI. Local Two Player assigns KettleRonin to Player 2. The HUD displays the mode, player labels, health bars, timer, and mode-specific controls. Result labels use the character names in Single Player and Player 1 / Player 2 in local mode.

## Controls

| Action | Player 1 | Player 2 |
|---|---|---|
| Move left / right | A / D | Left / Right Arrow |
| Jump / crouch | W / S | Up / Down Arrow |
| Light / heavy punch | J / K | Numpad 1 / 2 |
| Light / heavy kick | U / I | Numpad 4 / 5 |
| Special | O | Numpad 6 |
| Block | L | Right Shift |
| Hitbox visualization | H | H (shared debug toggle) |

Player 2 mappings are centralized in `PLAYER_2_MAPPING` next to `PLAYER_1_MAPPING`. Both configurable `PlayerController` instances emit the same `PlayerInput` movement, attack edge, block, and shared match-control shape. Attack input is queued only on non-repeat keydown. Phaser key states release movement and block on game focus loss; Player 2 Right Shift is tracked by its exact browser key code and released on keyup or focus loss.

## Match, AI, and reset behavior

The existing `CombatEngine` and `MatchManager` remain shared. Both fighters advance through the same movement, attack, hitbox, block, damage, hit stun, and knockback systems. Each fighter faces the other. Local mode applies Player 2 input and makes no AI decisions. Single Player invokes `AIController` and clears Player 2 block state. Changing mode in READY resets AI decision state and block state to avoid stale behavior.

KO and timeout use existing match rules. Timeout compares health; equal health is a draw. Results stop combat updates. Rematch resets health, positions, facing, fighter and attack state, cooldowns, AI state, and hit records before countdown. Mode selection is not available during countdown, fighting, or result states.

## Scope note

`IMPLEMENTATION_PLAN.md` describes local character selection in its Stage 6 task list. The Stage 6 request explicitly excludes character selection and specifies SpoonTail for Player 1 and KettleRonin for Player 2, so the implementation keeps that fixed assignment. Practice Mode remains represented by the existing single-player-versus-AI flow; no online features are added.

## Validation

Validation completed:

- `npm run test:unit`: PASS — 5 files, 29 tests. New unit coverage verifies both controller mappings and non-overlapping attack keys; the existing unit suites cover shared fighter, combat, match, and AI rules.
- `npm run test:e2e`: PASS — all 25 browser tests, including 7 Stage 6 tests for mode lockout, independent movement/jump/crouch, attack damage both ways, blocking both ways, focus loss, both KO winners, timeout winner/draw, rematch, and AI restoration. Existing Stage 3–5 browser tests passed in the same run.
- `npm run typecheck`: PASS — shared, client, and server TypeScript checks.
- `npm run build`: PASS — shared, client, and server production builds. Vite reports the existing Phaser bundle above its 500 kB warning threshold (about 1.51 MB); build succeeds.
- `git diff --check`: PASS.
- No files under `art-source/` changed.

## Known limitations

- Player 2 requires a keyboard with a numpad; browser or laptop layouts without a numpad need an external keyboard.
- The mode selector uses keyboard input; no clickable mode buttons were added.
- The game still uses preview-derived character frames and the documented limitations in `docs/asset-processing.md`.
