# JUNG MANCH (JM) – CODEX PROMPT 07
## Stage 5: Match Flow and Computer Opponent AI

Act as a Senior Fighting Game Engineer and TypeScript Game Architect.

Stages 1, 2A, 2B, 3 and 4 are completed. Implement Stage 5 only.

The objective is to transform the existing combat practice environment into a playable single-player fighting match against a computer-controlled opponent.

Do not rebuild the project or replace existing systems. Extend the current Phaser 3, TypeScript and combat architecture.

## 1. Read project documentation first

Read and follow:

- AGENTS.md
- SPEC.md
- GAME_DESIGN.md
- ART_GUIDELINES.md
- IMPLEMENTATION_PLAN.md
- docs/stage-3.md
- docs/stage-4.md
- docs/asset-processing.md

Inspect the current implementation before making changes.

Treat the existing combat system, attack definitions, fighter model and character animations as the foundation.

If any requirement conflicts with existing authoritative documentation, follow the documentation and explain the conflict in your completion report.

## 2. Match flow

Create a reusable match management system.

Support these match states:

- READY: Match is waiting to start.
- COUNTDOWN: Starting countdown.
- FIGHTING: Both fighters can fight.
- PLAYER_WON: Player 1 wins.
- OPPONENT_WON: Computer opponent wins.
- DRAW: Match ends without a winner.

Implement the following flow:

1. Display a ready screen.
2. Start a short countdown.
3. Enter the fighting state.
4. Allow both fighters to move and fight.
5. Detect when either fighter's health reaches zero.
6. End the match and declare the winner.
7. Display a match-over screen.
8. Allow the player to start a rematch.

The match must not continue accepting combat inputs after it ends.

Ensure a match cannot declare multiple winners or trigger the result flow repeatedly.

Use a configurable match duration. Read the existing game design documentation for the intended value. If none exists, choose a sensible initial value and document it.

When the timer expires:

- The fighter with more health wins.
- If both fighters have equal health, declare a draw.

## 3. Computer opponent AI

Implement a basic but functional AI controller for KettleRonin.

Create a separate AI module. Do not put AI decision-making directly inside FightingScene.

The AI must use the existing FighterModel, Combatant, CombatEngine and attack definitions.

The AI should:

- Detect the player's position.
- Face the player.
- Approach the player when outside attack range.
- Maintain a reasonable fighting distance.
- Select suitable attacks when in range.
- Use different attacks rather than repeating only one attack.
- Occasionally block incoming attacks.
- Avoid attacking during its own attack recovery or hit reaction.
- Respect cooldowns and valid combat states.
- Stop fighting when the match ends.

### AI decision-making

Use a simple, readable state-based AI.

Suggested states:

- APPROACH
- MAINTAIN_DISTANCE
- ATTACK
- BLOCK
- RECOVER

Implement sensible transitions between these states.

Use configurable values for:

- Preferred attack distance.
- Minimum and maximum approach distance.
- Decision interval.
- Attack selection probability.
- Blocking probability.
- Reaction delay.
- Difficulty parameters.

Avoid making the AI react instantly to every player action. Use a small reaction delay so that it behaves like a basic human opponent rather than a perfect machine.

Use deterministic random injection or a controllable random source so automated tests can reproduce AI decisions.

Do not use external AI services, LLM APIs or network calls.

## 4. AI attack selection

The AI must select from the existing attacks:

- Light Punch
- Heavy Punch
- Light Kick
- Heavy Kick
- Special

Use distance and cooldown availability when selecting an attack.

Avoid using Special on every opportunity.

Use a simple weighted selection strategy. Keep the weights configurable.

The AI should not attempt an attack if the target is outside that attack's effective range.

The AI should not attack when:

- The match is not in FIGHTING state.
- It is already attacking.
- It is in hit reaction.
- It is blocking.
- It has no health remaining.
- Its selected attack is unavailable due to cooldown.

## 5. Movement and combat integration

Preserve existing Player 1 controls:

- A: Move left.
- D: Move right.
- W: Jump.
- S: Crouch.
- J: Light Punch.
- K: Heavy Punch.
- U: Light Kick.
- I: Heavy Kick.
- O: Special.
- L: Block.
- H: Toggle hitbox visualization.

KettleRonin must now move and fight using AI.

Both fighters must:

- Face each other.
- Stay within arena boundaries.
- Use existing movement and combat rules.
- Use existing processed character animations.
- Respect hit stun, attack recovery and cooldowns.

Prevent the fighters from overlapping or passing through each other in an unintended way.

Use a configurable minimum separation distance.

Do not break the existing movement and combat functionality.

## 6. Health bars and match HUD

Replace the basic health text presentation with proper health bars.

Display:

- SpoonTail health bar.
- KettleRonin health bar.
- Remaining match time.
- Current match state.
- Countdown.
- Winner announcement when the match ends.

Health bars must reflect actual Combatant health values.

Use Phaser graphics or suitable game objects.

Keep the HUD readable and properly positioned at different browser sizes supported by the existing game configuration.

Do not introduce a large UI framework.

## 7. Match controls

Add:

- Enter: Start match from READY.
- Enter: Start rematch after a result.
- Escape: Return to READY or pause the match if pause functionality is implemented consistently.

If pause is implemented, ensure the timer, AI decisions, combat phases and movement all pause together.

Do not let the AI continue attacking while the match is paused.

Keep the controls documented in README.md.

## 8. Match reset and rematch

Implement a reliable reset mechanism.

On rematch:

- Reset both fighters' health to maximum.
- Reset positions.
- Reset facing directions.
- Reset movement states.
- Reset attack phases.
- Reset cooldowns.
- Reset hit stun and knockback.
- Reset AI state and decision timers.
- Reset match timer.
- Clear previous hit events.
- Return to READY and begin the normal match flow.

Do not recreate the Phaser game instance unnecessarily.

Avoid memory leaks and duplicate keyboard or scene event listeners.

## 9. Testing requirements

Add unit tests for:

### Match manager
- Initial READY state.
- Countdown progression.
- Transition into FIGHTING.
- Timer progression.
- Player victory.
- Opponent victory.
- Draw on timeout.
- Match termination.
- Prevention of repeated result transitions.
- Reset and rematch.

### AI controller
- Approaching a distant player.
- Maintaining preferred distance.
- Facing the player.
- Selecting an available attack.
- Respecting cooldowns.
- Not attacking during recovery or hit stun.
- Blocking behaviour.
- Stopping decisions when the match ends.
- Deterministic decisions using an injected random source.

### Integration tests
- AI approaches Player 1.
- AI attacks when within range.
- Player can damage the AI.
- AI can damage Player 1.
- Health bars reflect actual health.
- Match ends when health reaches zero.
- Timer expiry produces a winner or draw.
- Rematch restores a clean match.

Add Playwright tests for the important complete browser workflows.

Tests must verify actual state transitions and health changes, not only visible text.

## 10. Documentation

Create:

`docs/stage-5.md`

Document:

- Match state machine.
- Match timer rules.
- Win/loss/draw conditions.
- AI architecture.
- AI states and transitions.
- AI decision-making rules.
- Attack selection strategy.
- Difficulty configuration.
- Match reset behaviour.
- Test coverage.
- Known limitations.

Update README.md with:

- Single-player match instructions.
- Player controls.
- Match start and rematch controls.
- AI opponent description.

## 11. Acceptance criteria

Stage 5 is complete when:

1. A match can start through the READY and COUNTDOWN states.
2. KettleRonin moves and fights using the AI controller.
3. AI uses multiple attacks.
4. AI respects attack cooldowns and combat states.
5. Both fighters can damage each other.
6. Health bars reflect actual health.
7. Match timer works.
8. KO produces the correct winner.
9. Timer expiry produces a winner or draw based on health.
10. Match controls stop after the result.
11. Rematch resets both fighters and AI correctly.
12. Existing Stage 3 movement tests still pass.
13. Existing Stage 4 combat tests still pass.
14. New Stage 5 unit tests pass.
15. New Playwright tests pass.
16. TypeScript checks pass.
17. Production builds pass.
18. No original artwork is modified.

## 12. Strict scope restrictions

Do not implement:

- Local two-player keyboard controls.
- Character selection.
- Online multiplayer.
- Lobby or room codes.
- User accounts.
- Database persistence.
- Leaderboards.
- Ranking systems.
- Audio or music.
- Story mode.
- Multiple rounds or tournament mode unless already explicitly required by authoritative documentation.

Do not regenerate character artwork.

Do not weaken or delete existing tests to make the new implementation pass.

Do not refactor unrelated code.

Implement Stage 5 only.

## 13. Completion report

At completion, provide:

1. Summary of implemented features.
2. Files created and modified.
3. Match state machine explanation.
4. AI decision-making explanation.
5. AI configuration values.
6. Match timer and result rules.
7. Unit test results.
8. Playwright test results.
9. TypeScript and build results.
10. Known limitations.
11. Manual verification instructions.

Clearly report PASS, FAIL or NOT TESTED for each acceptance criterion.

Stop after Stage 5. Do not begin Stage 6 without approval.

**Primary objective: Deliver a complete playable single-player Jung Manch match against an AI-controlled KettleRonin, using the existing combat and movement systems.**