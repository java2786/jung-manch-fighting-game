# JUNG MANCH (JM) – CODEX PROMPT 11
## Stage 9: Complete Game Interface, Audio and Gameplay Polish

Act as a Senior Game UI/UX Designer, Phaser 3 Developer, Audio Engineer and Game Polish Specialist.

Stages 1–8 are completed.

Your objective is to transform the existing functional Jung Manch game into a polished, consistent and enjoyable browser-based fighting game.

This stage focuses on presentation, usability, audio, match experience and online rematch.

Do not rebuild the game or replace working gameplay systems.

## 1. Mandatory documentation review

Read:

- AGENTS.md
- SPEC.md
- GAME_DESIGN.md
- ART_GUIDELINES.md
- IMPLEMENTATION_PLAN.md
- docs/stage-5.md
- docs/stage-6.md
- docs/stage-7.md
- docs/stage-8.md
- README.md

Inspect the actual current implementation before modifying it.

Preserve all existing game modes:

1. Single Player vs AI.
2. Local Two Player.
3. Online Two Player.

Preserve server-authoritative online combat.

## 2. Main menu and navigation

Create a polished main menu for Jung Manch.

The menu should include:

- Game title: JUNG MANCH.
- Play Single Player.
- Local Two Player.
- Online Two Player.
- Controls / How to Play.
- Audio settings.
- Credits.

Use the existing visual identity and artwork.

Keep navigation simple and intuitive.

Provide clear transitions between:

- Main menu.
- Mode selection.
- Online lobby.
- Character/game preparation where already supported.
- Fighting environment.
- Pause screen.
- Match result screen.

Do not introduce a complex menu framework.

## 3. Visual interface improvements

Polish the existing game HUD.

Requirements:

- Consistent typography.
- Clear health bars.
- Player identification.
- Match timer.
- Countdown.
- Match state.
- Winner announcement.
- Clear player-versus-player presentation.
- Consistent button styling.
- Responsive layout.
- Appropriate spacing and alignment.

Ensure the interface does not obscure fighters or important arena areas.

Maintain visual consistency across all three game modes.

Use the existing art assets and game branding.

Do not regenerate original character artwork.

## 4. Character presentation

Improve character presentation using existing processed assets.

Requirements:

- Correct animation playback.
- Consistent character scaling.
- Consistent ground baseline.
- Correct facing direction.
- Smooth transitions between movement and combat animations.
- Appropriate hit reactions.
- Correct special attack presentation.

Do not invent new animation frames.

If an animation is missing or unsuitable, document it rather than generating replacement artwork.

## 5. Audio system

Implement a reusable audio management system.

Support:

- Background music.
- Menu interaction sounds.
- Match countdown sounds.
- Attack sounds.
- Hit impact sounds.
- Blocking sounds.
- Special attack sounds.
- KO and victory/defeat sounds.

Requirements:

- Centralized audio configuration.
- Separate music and sound-effect volume controls.
- Mute/unmute.
- Persistent user audio preferences using browser storage.
- Safe handling of browser autoplay restrictions.
- Audio cleanup when changing scenes.
- No duplicate music playback.
- No unnecessary audio loading.

Use original, appropriately licensed or public-domain audio assets.

Do not download copyrighted music or use commercial game soundtracks without permission.

If suitable audio assets are unavailable, create the audio integration and clearly document which sounds still require assets.

Do not let missing audio prevent the game from running.

## 6. Pause and resume

Implement consistent pause functionality.

Requirements:

- Pause active matches.
- Resume matches.
- Pause movement, attacks, AI decisions and local match timer together.
- Show a pause overlay.
- Provide resume and return-to-menu actions.

For online matches, pause must not be controlled by one client independently.

If online pause requires a server-authorized protocol, implement it through the Colyseus room.

Do not pause the server simulation merely because one browser tab loses focus.

If shared online pause is not appropriate, disable the online pause option and explain the reason.

## 7. Match results and rematch

Polish result presentation.

Display:

- Player names or character names.
- Winner.
- Loser.
- Final health.
- Match duration.
- Rematch option.
- Return to menu.

Preserve existing KO and timeout result logic.

### Online rematch

Implement online rematch using a server-authoritative protocol.

Requirements:

- Both players must request a rematch.
- The server validates both requests.
- A new match starts only after both players agree.
- Both players receive consistent reset state.
- Player assignments remain stable.
- Health, positions, cooldowns, AI state where applicable, match timer and combat state reset correctly.
- A player can cancel their request.
- A player leaving during the rematch process is handled safely.

Do not allow one client to restart the opponent's match without agreement.

If the current room lifecycle cannot safely support rematch, explain the architectural limitation and implement the safest compatible solution.

## 8. Controls and How to Play

Create an accessible controls/help screen.

Document:

### Player 1

- A/D: Move.
- W: Jump.
- S: Crouch.
- J/K: Punch.
- U/I: Kick.
- O: Special.
- L: Block.

### Player 2

- Arrow keys: Movement.
- Numpad 1/2: Punch.
- Numpad 4/5: Kick.
- Numpad 6: Special.
- Right Shift: Block.

Explain:

- Attack types.
- Blocking.
- Health and damage.
- Countdown.
- Match timer.
- KO.
- Rematch.
- Online room creation and joining.

Use clear, concise instructions.

## 9. Responsive design and usability

Test the interface at:

- Desktop resolutions.
- Laptop resolutions.
- Tablet-sized browser windows.
- Narrow browser windows.

The primary gameplay experience should remain designed for keyboard controls.

Do not claim mobile touch gameplay is supported unless it is actually implemented and tested.

Prevent:

- Unintended page scrolling.
- Clipped HUD.
- Overlapping controls.
- Hidden match results.
- Unusable menu layouts.

Ensure browser resizing does not corrupt game state.

## 10. Online experience improvements

Improve the online experience.

Provide clear indicators for:

- Connecting.
- Connected.
- Waiting for opponent.
- Opponent ready.
- Match starting.
- Reconnecting.
- Opponent disconnected.
- Match abandoned.
- Connection failed.

Use the existing server-authoritative state.

Do not create client-only representations of online match results.

Ensure reconnecting clients receive the correct authoritative state.

Do not implement new networking protocols unnecessarily.

## 11. Performance and asset loading

Improve loading and presentation where practical.

Requirements:

- Avoid unnecessary asset duplication.
- Avoid repeated audio loading.
- Avoid memory leaks.
- Clean up event listeners.
- Clean up audio instances.
- Avoid duplicate scene instances.
- Avoid excessive animation recreation.

Inspect the existing large Vite bundle.

If safe, introduce code splitting or lazy loading for menu, Phaser game and online networking dependencies.

Do not break production builds or existing gameplay.

Do not spend excessive time optimizing before measuring the result.

Document any remaining bundle-size warnings.

## 12. Accessibility and usability

Provide:

- Readable text.
- Clear button states.
- Visible keyboard focus.
- Sufficient text/background contrast.
- Clear error messages.
- Consistent navigation.
- No essential information conveyed by colour alone.

Do not add unnecessary accessibility frameworks.

## 13. Testing requirements

Add meaningful tests for:

### Interface

- Main menu rendering.
- Mode selection.
- Navigation.
- Controls/help screen.
- Responsive layout.
- Pause/resume.
- Match result screen.

### Audio

- Audio settings.
- Volume controls.
- Mute/unmute.
- Preference persistence.
- Safe behaviour when audio assets are missing.

### Match flow

- Local pause and resume.
- Match results.
- Local rematch.
- Online rematch agreement.
- Online rematch cancellation.
- Player departure during rematch.
- Correct authoritative reset.

### Regression

All existing tests for:

- Stage 3 movement.
- Stage 4 combat.
- Stage 5 AI and match flow.
- Stage 6 local multiplayer.
- Stage 7 online lobby.
- Stage 8 server-authoritative online combat.

must continue passing.

Use two independent browser contexts for online rematch and synchronization tests.

Do not rely exclusively on mocked online state.

## 14. Documentation

Create:

`docs/stage-9.md`

Document:

- Menu and navigation architecture.
- HUD changes.
- Audio architecture.
- Audio asset inventory and licensing information.
- Pause behaviour.
- Match result presentation.
- Rematch protocol.
- Responsive design.
- Performance improvements.
- Testing results.
- Known limitations.

Update README.md with:

- Game overview.
- Supported game modes.
- Controls.
- Audio settings.
- Online multiplayer instructions.
- Development instructions.
- Known limitations.

Do not duplicate existing technical documentation unnecessarily.

## 15. Acceptance criteria

Stage 9 is complete when:

1. Main menu works.
2. All three game modes remain accessible.
3. HUD is polished and consistent.
4. Character animations display correctly.
5. Audio management works.
6. Volume and mute controls work.
7. Audio preferences persist.
8. Local pause/resume works.
9. Online pause follows server-authorized rules or is safely disabled.
10. Match result screen works.
11. Local rematch works.
12. Online rematch requires both players' agreement.
13. Online status and disconnect messages are clear.
14. Controls/help screen is available.
15. Responsive interface works at supported resolutions.
16. Existing gameplay functionality remains intact.
17. Existing Stage 1–8 tests pass.
18. New Stage 9 tests pass.
19. TypeScript checks pass.
20. Production builds pass.
21. Original artwork remains unchanged.

## 16. Strict scope restrictions

Do not implement:

- Additional characters.
- Additional arenas.
- Story mode.
- Tournament mode.
- Ranked matchmaking.
- Leaderboards.
- Accounts.
- Database persistence.
- Payment systems.
- Advertisements.
- Voice chat.
- Complex mobile touch controls.
- Unnecessary external services.

Do not regenerate original character artwork.

Do not weaken or remove existing tests.

Do not rewrite working gameplay systems without a demonstrated technical reason.

Complete Stage 9 only.

## 17. Completion report

Provide:

1. Implemented features.
2. Files created and modified.
3. Main menu and navigation details.
4. HUD improvements.
5. Audio implementation and asset inventory.
6. Pause behaviour.
7. Match result and rematch behaviour.
8. Online experience improvements.
9. Responsive verification.
10. Performance changes.
11. Unit test results.
12. Playwright test results.
13. Two-client online test results.
14. TypeScript and production build results.
15. Known limitations.
16. Manual verification instructions.

Mark every acceptance criterion PASS, FAIL or NOT TESTED.

Stop after Stage 9. Do not begin Stage 10.

**Primary objective: Deliver a polished and complete Jung Manch gameplay experience across Single Player, Local Two Player and Online Two Player modes, while preserving the existing server-authoritative architecture.**