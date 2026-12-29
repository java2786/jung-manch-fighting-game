# JUNG MANCH (JM) – CODEX PROMPT 08
## Stage 6: Local Two-Player Mode

Act as a Senior Fighting Game Engineer and TypeScript Game Architect.

Stages 1–5 are completed. Implement Stage 6 only.

**Objective:** Add a local two-player mode in which two people can fight each other on the same computer using separate keyboard controls.

Preserve the existing single-player mode against AI. Both modes must remain playable.

## 1. Inspect before implementation

Read:

- AGENTS.md
- SPEC.md
- GAME_DESIGN.md
- ART_GUIDELINES.md
- IMPLEMENTATION_PLAN.md
- docs/stage-5.md
- Relevant Stage 3 and Stage 4 documentation

Inspect the current implementation of:

- FightingScene
- FighterModel
- Combatant
- CombatEngine
- PlayerController
- AIController
- MatchManager

Understand how the current single-player mode works before changing anything.

Do not rebuild or replace existing systems unnecessarily.

## 2. Game modes

Support two modes:

1. **Single Player:** SpoonTail controlled by Player 1, KettleRonin controlled by existing AI.
2. **Local Two Player:** SpoonTail controlled by Player 1, KettleRonin controlled by Player 2.

Provide a simple mode-selection interface in the READY state.

Suggested controls:

- Press `1` to select Single Player.
- Press `2` to select Local Two Player.
- Press `Enter` to start the selected mode.

Display the currently selected mode clearly.

If the current UI architecture supports clickable controls without significant complexity, simple mode-selection buttons may also be added. Keyboard selection must work regardless.

Do not allow mode changes during an active match.

## 3. Player 1 controls

Preserve all existing controls:

| Action | Key |
|---|---|
| Move left | A |
| Move right | D |
| Jump | W |
| Crouch | S |
| Light Punch | J |
| Heavy Punch | K |
| Light Kick | U |
| Heavy Kick | I |
| Special | O |
| Block | L |

Keep existing hitbox debugging functionality available during development.

## 4. Player 2 controls

Implement an independent Player 2 input controller.

Use this default mapping:

| Action | Key |
|---|---|
| Move left | Left Arrow |
| Move right | Right Arrow |
| Jump | Up Arrow |
| Crouch | Down Arrow |
| Light Punch | Numpad 1 |
| Heavy Punch | Numpad 2 |
| Light Kick | Numpad 4 |
| Heavy Kick | Numpad 5 |
| Special | Numpad 6 |
| Block | Right Shift |

Keep the controls configurable in one clearly defined location.

Avoid overlapping Player 1 and Player 2 key mappings.

Ensure keydown and keyup handling works correctly. Holding an attack key must not cause unintended repeated attacks.

Handle browser focus loss safely by releasing held movement and block inputs.

## 5. Input architecture

Do not duplicate the entire PlayerController implementation for Player 2.

Refactor the existing input architecture only as much as necessary to support independently configured keyboard controllers.

Both controllers should produce the same common input structure and feed the existing FighterModel and Combatant systems.

Ensure:

- Both players can move independently.
- Both players can jump and crouch.
- Both players can attack independently.
- Both players can block independently.
- Both players can attack each other.
- Both players can receive hit stun and knockback.
- Both players face each other correctly.

Do not introduce a new combat engine.

## 6. AI integration

Single Player mode must continue using the existing AIController.

Local Two Player mode must not run AI decisions for KettleRonin.

Ensure there is no conflict between Player 2 input and AI input.

Switching modes must correctly enable or disable the AI.

## 7. Match and result integration

Reuse the existing MatchManager.

In Local Two Player mode:

- Player 1 victory must be displayed as Player 1 wins.
- Player 2 victory must be displayed as Player 2 wins.
- Timeout must compare both health values.
- Equal health must produce a draw.

Preserve the existing countdown, match timer, KO and rematch functionality.

The match must stop accepting combat inputs after it ends.

Rematch must reset both players' health, positions, facing, combat state and input state.

Switching back to Single Player must restore AI control.

## 8. HUD and controls

Update the HUD to clearly distinguish:

- PLAYER 1 – SpoonTail.
- PLAYER 2 – KettleRonin.

Show both health bars, match timer and current game mode.

Display the appropriate control instructions for the selected mode.

Keep the interface readable and avoid covering the fighters or arena.

Do not redesign the complete game interface.

## 9. Testing requirements

### Unit tests

Add tests for:

- Player 1 and Player 2 input mappings.
- Independent movement input.
- Independent attack input.
- Independent block input.
- Key release behaviour.
- Browser focus-loss handling.
- AI enabled in Single Player mode.
- AI disabled in Local Two Player mode.
- Correct mode switching.
- Match reset in both modes.

### Playwright tests

Add browser tests verifying:

1. Single Player mode remains selectable and playable.
2. Local Two Player mode can be selected.
3. Player 1 moves independently.
4. Player 2 moves independently.
5. Both players can attack.
6. Player 1 can damage Player 2.
7. Player 2 can damage Player 1.
8. Both players can block.
9. AI does not control Player 2 in local mode.
10. Both players can win.
11. Timeout produces the correct winner or draw.
12. Rematch resets both players.
13. Switching back to Single Player restores AI behaviour.
14. Existing Stage 3, 4 and 5 tests continue passing.

Tests must verify actual game state, health changes and input behaviour, not merely visible labels.

## 10. Documentation

Create:

`docs/stage-6.md`

Document:

- Supported game modes.
- Player 1 controls.
- Player 2 controls.
- Input architecture.
- AI activation rules.
- Match result handling.
- Rematch behaviour.
- Test coverage.
- Known limitations.

Update README.md with local two-player instructions.

## 11. Strict scope restrictions

Do not implement:

- Online multiplayer.
- WebSocket rooms.
- Room codes or lobby.
- Server-authoritative combat.
- Character selection.
- Additional characters.
- Additional arenas.
- Audio or music.
- Accounts, databases or leaderboards.

Do not modify original artwork.

Do not weaken or remove existing tests.

Do not refactor unrelated systems.

Implement Stage 6 only.

## 12. Acceptance criteria

Stage 6 is complete when:

1. Both Single Player and Local Two Player modes work.
2. Player 1 and Player 2 have independent keyboard controls.
3. Both players can move, jump, crouch, attack and block.
4. Both players can damage each other.
5. The existing combat system is reused.
6. AI runs only in Single Player mode.
7. Match countdown, timer and results work in both modes.
8. Both players can win.
9. Rematch resets both players correctly.
10. Switching modes does not leave stale AI or input behaviour.
11. Existing Stage 3, 4 and 5 tests pass.
12. New Stage 6 tests pass.
13. TypeScript checks pass.
14. Production builds pass.
15. Original artwork remains unchanged.

## 13. Completion report

Report:

- Implemented features.
- Files created and modified.
- Mode-selection behaviour.
- Player 1 and Player 2 controls.
- Input architecture.
- AI activation behaviour.
- Match result handling.
- Unit test results.
- Playwright test results.
- TypeScript and build results.
- Known limitations.
- Manual verification instructions.

Mark each acceptance criterion PASS, FAIL or NOT TESTED.

Stop after Stage 6. Do not begin online multiplayer.

**Primary objective: Make Jung Manch playable by two people on one computer while preserving the existing AI single-player experience.**