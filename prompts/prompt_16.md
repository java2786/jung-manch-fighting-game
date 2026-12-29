# JUNG MANCH — Mixed Xbox Controller + Keyboard Support

Act as a Senior Phaser 3 Game Developer, TypeScript Architect and Game Input Systems Engineer.

## 1. Objective

Implement Xbox controller support in the existing Jung Manch (JM) browser-based fighting game.

The primary objective is to enable two people to play Local Two Player mode using:

- One physical Xbox controller.
- One MacBook keyboard.

Both players must be able to perform all existing fighting actions.

This is an enhancement to the existing game. Do not rebuild the game or modify its combat mechanics.

## 2. Primary Gameplay Requirement

The game must support two input configurations.

### Configuration A — Recommended Default

Player 1: Xbox Controller

| Controller Button | Action |
|---|---|
| Left Stick Left/Right | Move |
| D-Pad Left/Right | Move |
| A | Jump |
| B | Crouch |
| X | Light Punch |
| Y | Heavy Punch |
| LB | Light Kick |
| RB | Heavy Kick |
| RT | Special Attack |
| LT | Block |

Player 2: Mac Keyboard

| Keyboard | Action |
|---|---|
| A | Move Left |
| D | Move Right |
| W | Jump |
| S | Crouch |
| J | Light Punch |
| K | Heavy Punch |
| U | Light Kick |
| I | Heavy Kick |
| O | Special Attack |
| L | Block |

### Configuration B — Reverse Arrangement

Player 1: Mac Keyboard using the same WASD and J/K/U/I/O/L controls.

Player 2: Xbox Controller using the same controller mapping.

Both configurations must work without changing the combat engine.

## 3. Controller Assignment and Selection

Implement a simple input-device selection interface for Local Two Player mode.

Provide these options:

1. Player 1: Controller / Player 2: Keyboard.
2. Player 1: Keyboard / Player 2: Controller.

Requirements:

- Configuration A should be selected by default.
- Detect connected Xbox controllers.
- Automatically identify the first available controller.
- Allow selecting another connected controller if multiple controllers are detected.
- Never assign the same physical controller to both players.
- Display the current device assignment.
- If the controller disconnects, safely release all its held inputs.
- Allow reconnecting and resuming controller use without restarting the application.
- Do not silently transfer controller ownership to another player during an active match.

If no controller is connected, show a clear message explaining that a controller is required for the selected configuration.

Do not require users to press Numpad keys.

## 4. Single Player Mode

Preserve the existing Single Player vs AI mode.

Support:

- Player 1 using Xbox Controller.
- Player 1 using Mac keyboard.

The AI opponent must remain unchanged.

## 5. Online Two Player Mode

Preserve the existing Colyseus server-authoritative architecture.

Requirements:

- Controller input must enter through the existing local-player input pipeline.
- Continue sending validated input through the existing network protocol.
- Do not modify remote fighter state directly.
- Do not bypass server-side combat validation.
- Preserve existing room, connection, synchronization and rematch functionality.

## 6. Technical Architecture

First inspect the existing repository and understand its input architecture.

Read:

- AGENTS.md
- SPEC.md
- GAME_DESIGN.md
- IMPLEMENTATION_PLAN.md

Inspect relevant existing files, including:

- PlayerController.ts
- ControllerMappings.ts
- FightingScene.ts
- FighterModel.ts
- Combatant.ts
- CombatEngine.ts
- MainMenuView.ts
- OnlineLobbyView.ts

Verify actual paths before making changes.

Implement a maintainable input architecture.

Suggested components:

- KeyboardInputAdapter
- GamepadInputAdapter
- InputManager
- ControllerAssignmentManager

These are architectural suggestions. Reuse existing modules wherever appropriate.

### Critical architectural rule

Both keyboard and gamepad must produce the same existing PlayerInput contract.

The combat engine must remain completely independent of the input device.

Do not duplicate movement, attacks, blocking, damage or combat logic.

### Gamepad API

Use Phaser 3's existing input capabilities or the native browser Gamepad API, whichever best fits the current project.

Requirements:

- Xbox One and Xbox Series X/S compatibility.
- USB and Bluetooth support where exposed by the browser.
- Analog stick support.
- Configurable dead-zone handling.
- D-Pad support.
- Button press-edge detection.
- Held-button detection.
- Connection and disconnection handling.
- Proper listener cleanup.
- Browser focus-loss handling.
- No unnecessary dependencies.

Use standard Gamepad API mappings where available, but handle unsupported or non-standard mappings gracefully.

## 7. Input Behavior

Ensure the following semantics:

- Movement: continuous input.
- Jump: one action per button press.
- Attacks: one action per button press, respecting existing cooldowns.
- Crouch: held input.
- Block: held input.
- Pause: existing match pause/resume behavior.

Prevent:
- Repeated attacks from a continuously held button.
- Stuck movement after controller disconnection.
- Stuck block or crouch states.
- Duplicate actions from analog stick and D-Pad.
- Keyboard input affecting the wrong player.
- Controller input affecting the wrong player.

The Mac keyboard must not depend on numeric keypad availability.

## 8. User Interface

Update the existing Local Two Player setup and How to Play screens.

Show:

- Player 1 selected input device.
- Player 2 selected input device.
- Controller connection status.
- Xbox button mapping.
- Mac keyboard mapping.
- Controller disconnected notification.

Keep the UI consistent with the existing Jung Manch design.

Do not redesign the entire game interface.

## 9. Testing

Create automated unit and browser tests.

Cover:

1. Gamepad connection.
2. Gamepad disconnection.
3. Controller assignment to Player 1.
4. Controller assignment to Player 2.
5. Configuration A.
6. Configuration B.
7. Analog stick movement.
8. D-Pad movement.
9. Analog dead-zone handling.
10. Jump.
11. Crouch.
12. Light punch.
13. Heavy punch.
14. Light kick.
15. Heavy kick.
16. Special attack.
17. Blocking.
18. Keyboard and controller simultaneous input.
19. Controller disconnection during gameplay.
20. Controller reconnection.
21. Input release after focus loss.
22. Scene restart and listener cleanup.
23. Existing Single Player vs AI regression.
24. Existing Local Two Player regression.
25. Existing Online Two Player regression.

Mock Gamepad API inputs for automated tests.

Do not claim physical Xbox hardware testing unless actually performed.

## 10. Strict Restrictions

- Do not replace Phaser 3.
- Do not rewrite the existing input or combat architecture unnecessarily.
- Do not modify character sprites or animation frames.
- Do not change fighter sizes or positions.
- Do not change health, damage or attack timings.
- Do not change AI behavior.
- Do not change online multiplayer authority.
- Do not remove keyboard controls.
- Do not introduce Numpad dependencies.
- Do not upgrade dependencies without a strong technical reason.
- Do not introduce unnecessary libraries.
- Do not commit or push changes automatically.

## 11. Verification

Run:

- npm run test:unit
- npm run test:e2e
- npm run typecheck
- npm run build
- git diff --check

Run the existing complete regression suite, not just the new controller tests.

Fix regressions introduced by this implementation.

## 12. Documentation

Update README.md and the relevant game documentation.

Document:

- Xbox controller setup on macOS.
- USB and Bluetooth connection instructions.
- Default button mapping.
- Both player assignment configurations.
- Controller connection/disconnection behavior.
- Browser compatibility limitations.
- Troubleshooting.

Avoid duplicate documentation.

## 13. Final Completion Report

Provide:

1. Implementation summary.
2. Files created.
3. Files modified.
4. Input architecture.
5. Controller mapping.
6. Player assignment behavior.
7. Unit test results.
8. Playwright test results.
9. TypeScript results.
10. Production build results.
11. Known limitations.
12. Manual testing instructions.

Clearly distinguish automated testing from physical controller testing.

## Definition of Done

The implementation is complete when:

- One person can play with an Xbox controller.
- Another person can play with the Mac keyboard.
- Either player can switch input devices through the setup interface.
- Both players can perform all fighting actions.
- No Numpad keys are required.
- Existing keyboard-only gameplay continues working.
- Single Player, Local Two Player and Online Two Player functionality remain intact.
- All existing automated regression tests pass.