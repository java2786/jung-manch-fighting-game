# Jung Manch — Final Gameplay Fixes, Asset Replacement and Contest Submission Hardening

Act as a senior Phaser 3 game developer, TypeScript engineer, multiplayer systems engineer and QA specialist.

## 1. Objective

Prepare the existing Jung Manch (JM) project for its GeeksforGeeks × OpenAI Codex December 2026 submission.

Time is extremely limited. Prioritize fixing existing gameplay defects, preserving working functionality, and producing a reliable submission.

This is NOT a game rewrite or a new feature-development phase.

Work directly with the existing codebase.

Do not replace working architecture or introduce unnecessary dependencies.

## 2. Verified current project status

The following information has been confirmed by the developer.

### Existing implementation

- Phaser 3 and TypeScript.
- Vite frontend.
- Node.js and Colyseus backend.
- Shared TypeScript contracts.
- Single Player versus AI.
- Local Two Player.
- Online multiplayer.
- Two existing fighters: SpoonTail and KettleRonin.
- Combat system with attacks, combos, blocking and special attacks.
- Health, timer, round and match-completion systems.
- Rematch and return-to-menu functionality.
- Existing game HUD.
- Existing sound effects and audio controls.

### Manually verified by the developer

- Keyboard controls work.
- Redgear game controller works.
- Controller and keyboard gameplay work.
- Online multiplayer works in the developer's local testing environment.
- Basic special attack activation works.
- Existing combos work.

### Known defects and limitations

1. The special attack activates, but its energy ball does not visibly travel from the attacking player to the opponent.
2. The energy ball must reach the opponent and cause damage on collision.
3. Diagonal jumping has never been available through keyboard or controller input.
4. There is no dedicated character-selection screen.
5. Online multiplayer has been tested locally, but hosted multiplayer and two-physical-device testing have not been independently verified.

Do not incorrectly report these as all-new features.

## 3. Task A — Fix the special attack projectile

This is the highest gameplay priority.

The special attack currently activates, but the energy ball does not visibly travel from the attacking player toward the opponent.

Inspect the complete existing implementation.

Trace:

1. Special attack input.
2. Energy/cooldown validation.
3. Attack creation.
4. Projectile object creation.
5. Projectile position.
6. Facing direction.
7. Projectile velocity.
8. Update loop.
9. Collision detection.
10. Damage application.
11. Projectile destruction.
12. Multiplayer synchronization.

### Expected behaviour

When a player activates a special attack:

- An energy ball should visibly spawn near the attacking fighter.
- It should travel horizontally toward the opponent.
- It must travel in the correct direction based on the fighter's facing direction.
- It must have visible movement rather than remaining attached to the fighter.
- It must use an appropriate speed and size.
- It must collide with the opponent.
- A successful collision must cause the existing special-attack damage.
- The projectile must disappear after collision.
- It must also disappear safely when it leaves the arena.
- It must not damage the same opponent repeatedly.
- It must not remain active after the match ends.

### Multiplayer requirements

Preserve the existing server-authoritative combat architecture.

For online matches:

- The server must remain authoritative for damage.
- Clients must not independently apply authoritative damage.
- Synchronize projectile state using the existing networking architecture where required.
- Avoid creating duplicate damage events.
- Prevent inconsistent projectile state between players.

For local matches:

- Ensure the projectile works for both Player 1 and Player 2.

### Important

Do not merely add a visual animation that is disconnected from the combat system.

The projectile must be part of the actual attack and collision flow.

Do not introduce a new combat architecture.

## 4. Task B — Implement diagonal jumping

Diagonal jumping has never been available in the current game.

Implement it as a natural extension of the existing movement and jump controls.

### Keyboard behaviour

For both players, where the existing control mappings permit:

- Jump + move left should produce a diagonal jump to the left.
- Jump + move right should produce a diagonal jump to the right.
- Jump alone should preserve the existing vertical jump.

Use simultaneous input rather than requiring a new key.

### Controller behaviour

Support the same behaviour through:

- Left stick + jump button.
- D-pad left/right + jump button, if supported by the existing input adapter.

Preserve the existing controller mapping.

### Physics requirements

- Reuse existing fighter movement and jump physics.
- Maintain appropriate horizontal and vertical velocity.
- Avoid excessive diagonal speed.
- Respect arena boundaries.
- Preserve collision handling.
- Prevent repeated jump activation while already airborne unless the existing game supports multiple jumps.
- Preserve normal movement and jumping.

### Testing

Verify:

- Vertical jump.
- Left diagonal jump.
- Right diagonal jump.
- Landing.
- Arena boundaries.
- Keyboard input.
- Controller input.
- Both players.
- Existing attack and movement behaviour during jumps.

Do not introduce unrelated movement features.

## 5. Task C — Replace the dojo arena background

A new, clean, watermark-free arena image has been supplied.

Its filename is:

`dojo-arena.png`

Its intended source location is:

`art-source/arenas/dojo-arena.png`

### Requirements

1. Inspect the existing asset-loading architecture.
2. Find all references to the existing dojo arena.
3. Determine whether the game loads the source image directly or uses a processed/copied version.
4. Preserve the existing Phaser asset key.
5. Preserve the existing file path and filename contract.
6. Refresh generated or processed copies only if necessary.
7. Verify the actual Phaser scene displays the new background.
8. Preserve existing arena dimensions, scaling, fighter positioning and collision boundaries.
9. Do not modify the supplied artwork.
10. Do not modify other arena images.

Do not assume replacing the source file automatically refreshes processed assets.

Report the actual image-loading path and any regeneration performed.

## 6. Task D — Preserve controller functionality

The developer has manually confirmed that the Redgear controller works.

Do not redesign or replace the controller input system.

Verify that:

- Existing controller buttons still work.
- Movement works.
- Attacks work.
- Combos work.
- Blocking works.
- Special attack activation works.
- Diagonal jumping works after implementation.
- Keyboard and controller can be used together.
- Existing Player 1 and Player 2 assignments remain unchanged.

Do not introduce a new controller dependency.

## 7. Task E — Preserve existing game functionality

Do not modify working functionality unnecessarily.

Regression-test:

- Single Player versus AI.
- Local Two Player.
- Online multiplayer.
- Basic attacks.
- Combos.
- Blocking.
- Special attack.
- Health and damage.
- Timer.
- Round transitions.
- Match completion.
- Rematch.
- Return to Menu.
- Pause and resume.
- Audio controls.
- Keyboard input.
- Controller input.

There is currently no dedicated character-selection screen.

Do not implement character selection in this task. Record it as a known limitation.

## 8. Task F — Final visual and gameplay verification

Verify:

- New dojo background is visible.
- No Gemini watermark is present in the supplied replacement artwork.
- Both fighters are displayed correctly.
- HUD remains readable.
- Health bars update correctly.
- Timer works.
- Special attack projectile is visible.
- Projectile reaches the opponent.
- Collision causes damage.
- Match-completion screen works.
- No unwanted ENTER / READY overlay appears after match completion.
- Arena and HUD are not obscured by unwanted dark overlays.

Do not redesign the HUD or add new visual effects unrelated to the requested fixes.

## 9. Task G — Automated testing and quality assurance

Run the actual scripts defined by the project.

At minimum, execute:

- Unit and server tests.
- Playwright end-to-end tests.
- TypeScript checks.
- Production build.
- npm audit.
- git diff --check.

Add or update focused tests for:

- Projectile movement.
- Projectile direction.
- Projectile collision.
- Damage application.
- Projectile cleanup.
- Diagonal jumping.
- Keyboard and controller input.

Do not remove tests or weaken assertions to obtain passing results.

Do not invent test results.

If a test fails, report the actual failure.

## 10. Task H — Final submission documentation

Update or create:

`docs/final-submission-readiness.md`

Include:

1. Final project description.
2. Implemented game features.
3. Special attack fix.
4. Diagonal jumping implementation.
5. Controller verification status.
6. Arena asset replacement.
7. Automated test results.
8. Production build result.
9. Security audit result.
10. Online multiplayer verification limitations.
11. Known limitations, including the absence of character selection.
12. Performance observations, including the existing large JavaScript chunk advisory.
13. Recommended demonstration sequence.
14. Final submission GO / NO-GO assessment.

Clearly distinguish:

- Existing features.
- Newly implemented fixes.
- Developer-manually-tested functionality.
- Automated-test-verified functionality.
- Functionality not independently verified.

Do not claim hosted multiplayer or two-physical-device testing has passed.

## 11. Time and scope restrictions

This is the final stabilization phase.

Do not:

- Rewrite the game.
- Replace Phaser or Colyseus.
- Change the existing architecture.
- Add adaptive AI.
- Add an AI training coach.
- Add character selection.
- Add new characters.
- Add new game modes.
- Add unnecessary dependencies.
- Redesign the HUD.
- Change combat balance unnecessarily.
- Change original sprite assets.
- Deploy without explicit authorization.
- Commit or push automatically.

If a requested fix requires a risky architectural change, stop and explain the risk before proceeding.

Prioritize the special attack and diagonal jumping over optional improvements.

## 12. Execution order

Follow this order:

1. Inspect the current Git working tree and identify existing user changes.
2. Inspect the existing special attack implementation.
3. Fix and test the projectile.
4. Implement and test diagonal jumping.
5. Verify the new arena asset and refresh the asset pipeline if necessary.
6. Run regression tests.
7. Run production build and security checks.
8. Update the final submission-readiness document.
9. Report the final result.

Do not overwrite or discard existing uncommitted changes.

## 13. Final response format

Report:

### Completed
List actual completed fixes.

### Tests
List each test command and its actual result.

### Remaining issues
List defects and known limitations.

### Multiplayer verification
Clearly state what was tested locally and what remains unverified.

### Changed files
List every modified or created file.

### Submission decision
Give an honest GO / NO-GO recommendation with reasons.

The goal is to make the existing Jung Manch project stable, demonstrable and honestly presentable for submission within the available time.