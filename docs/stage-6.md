# Stage 6 — Local Two-Player Mode and Gamepad Input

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
| Light / heavy punch | J / K | N / M (or Numpad 1 / 2) |
| Light / heavy kick | U / I | , / . (or Numpad 4 / 5) |
| Special | O | / (or Numpad 6) |
| Block | L | Right Shift |
| Hitbox visualization | H | H (shared debug toggle) |

Local Two Player now opens a device assignment screen. The default is **Player 1: Controller / Player 2: Keyboard**. The reverse assignment is available, and a keyboard-only fallback preserves two-keyboard play without requiring a controller or a numpad. The Mac keyboard mapping uses the same layout for either assigned keyboard player: A/D move, W jumps, S crouches, J/K punch, U/I kick, O special, and L blocks. In keyboard-only mode, Player 2 uses arrow keys, N/M punches, comma/period kicks, slash special, and Right Shift block. The original numpad attack keys remain optional aliases.

`GamepadInputAdapter` polls the browser Gamepad API and maps the standard Xbox layout into the same `PlayerInput` contract as `PlayerController`. Left stick and D-pad directions resolve to one movement value; the default analog dead zone is 0.20. A/B map to jump/crouch, X/Y to light/heavy punch, LB/RB to light/heavy kick, RT to special, LT to block, and Menu starts or pauses when the controller is assigned to Player 1. The setup screen detects connected pads, selects the first by default, and lets the user choose another connected device. An assigned controller is never moved to the other player during a match. Disconnect releases input; the same selected browser gamepad index resumes on reconnection.

For single-player and online modes, Player 1 can use either keyboard or controller; both are accepted through the same local input path. Online inputs still pass through `sendOnlineInput` and the server's existing validation and authoritative simulation. Remote fighter state is not written from gamepad input.

Player 2 mappings are centralized in `PLAYER_2_MAPPING` next to `PLAYER_1_MAPPING`. Both configurable `PlayerController` instances emit the same `PlayerInput` movement, attack edge, block, and shared match-control shape. Attack input is queued only on non-repeat keydown. Phaser key states release movement and block on game focus loss; Player 2 Right Shift is tracked by its exact browser key code and released on keyup or focus loss.

## Match, AI, and reset behavior

The existing `CombatEngine` and `MatchManager` remain shared. Both fighters advance through the same movement, attack, hitbox, block, damage, hit stun, and knockback systems. Each fighter faces the other. Local mode applies Player 2 input and makes no AI decisions. Single Player invokes `AIController` and clears Player 2 block state. Changing mode in READY resets AI decision state and block state to avoid stale behavior.

KO and timeout use existing match rules. Timeout compares health; equal health is a draw. Results stop combat updates. Rematch resets health, positions, facing, fighter and attack state, cooldowns, AI state, and hit records before countdown. Mode selection is not available during countdown, fighting, or result states.

## Scope note

`IMPLEMENTATION_PLAN.md` describes local character selection in its Stage 6 task list. The Stage 6 request explicitly excludes character selection and specifies SpoonTail for Player 1 and KettleRonin for Player 2, so the implementation keeps that fixed assignment. Practice Mode remains represented by the existing single-player-versus-AI flow; no online features are added.

## Validation

- `npm run test:unit`: PASS — 9 files, 50 tests, including Gamepad API mapping, nonstandard mapping rejection, analog dead zone, D-pad movement, edge/held actions, disconnect release, and focus-loss release.
- `npm run test:e2e`: PASS — all 36 Chromium tests. New coverage includes both local device assignments, P1 controller plus P2 Mac keyboard, single-player controller input, controller disconnect/reconnect, missing-controller messaging, Player 2 attacks without a numpad, and mocked gamepad movement synchronized through an online two-client room. Existing local, AI, and combat regressions passed.
- `npm run typecheck`: PASS — shared, client, and server TypeScript checks.
- `npm run build`: PASS — shared, client, and server production builds. Vite reports the Phaser bundle above its 500 kB advisory threshold (1.75 MB minified); build succeeds.
- `git diff --check`: PASS.
- No files under `art-source/` changed. No physical Xbox controller was tested; controller behavior is verified with a mocked browser Gamepad API.

## Xbox controller setup and limitations

On macOS, plug the Xbox controller into USB or pair it under **System Settings → Bluetooth**. Return focus to the game and press a controller button if the browser has not exposed it yet. Open **Local Two Player** and choose which player uses the controller. With multiple pads, select the intended device in the controller dropdown. During a match, reconnecting the same device at the same browser gamepad index resumes its input; a different index remains unassigned until it is selected in setup. Disconnect immediately releases movement, crouch, and block.

Input requires a browser that exposes the Gamepad API. Standard Xbox button indices are used; browsers and controller models that expose a nonstandard layout may report different controls. Automated tests mock the API. No physical Xbox controller has been tested as part of this change. A browser tab that loses focus releases keyboard and gamepad inputs until it regains focus.

The game still uses preview-derived character frames and the documented limitations in `docs/asset-processing.md`.
