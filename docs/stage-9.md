# Stage 9 — Interface, audio controls, and gameplay polish

## Player-facing changes

- Added a responsive main menu for Practice Mode, Local Two Player, Online Match, How to Play, Audio Settings, and Credits.
- Added a compact controls/combat guide, including online room and rematch instructions.
- Added accessible result and pause dialogs. Local pause suspends the match timer and game actions; online matches cannot be paused by an individual client.
- Added result summaries with fighter health and elapsed time. Local players can rematch immediately. Online rematches require a request from each connected player; either player can cancel their request. A departure during a pending request ends the room as abandoned.
- Result poses use the supplied character animation frames when those frames are available.

## Pause and readiness lifecycle

Local pause now uses Phaser's ScenePlugin lifecycle. Pressing **P** latches one native keydown event, clears both player controllers, and pauses the scene. Resume clears pending/held inputs, resumes that same scene, and restores canvas focus without resetting `MatchManager`; this preserves the timer and combat state. The scene event handlers are registered once during `create` and removed on shutdown. Returning to the menu resumes a paused scene before resetting the match. Results do not accept pause input.

The menu is hidden until the scene has built its fighters, controllers, HUD, event handlers, and initial presentation. The scene then sets `canvas[data-game-ready="true"]` and emits `game:ready`; the app shows the menu from that event. Browser tests wait for this signal and the initial READY state, including after page reload. This avoids interacting with the DOM menu before the scene can handle its events.

The numeric **1 / 2 / 3** shortcuts are also handled by the focused menu while it is on its home view. They preserve the existing READY-only mode selection flow, and **3** opens the same real online lobby.

## Audio and preferences

`client/src/game/audio/AudioSettings.ts` stores music volume, effects volume, and mute preference in browser local storage. `AudioManager` applies those preferences to centrally routed cues and music. It starts music only in response to a user action, avoids duplicate music, tolerates missing files or a locked audio device, stops music and active effects on disposal, and removes completed effects from its active set. Missing sound keys are safe no-ops, so the game remains usable without sound files.

No licensed, project-local audio files were available in the supplied assets. Audio generation produced source resources, but the supported local-save flow failed, so no audio was copied into the repository. The audio asset map is intentionally empty; controls and persistence work, but this build has no audible music or effects. Add approved source files under `art-source/`, document their provenance, process/copy them under `client/public/assets/audio/`, then map the filenames in `AudioManager` before claiming playback is integrated.

## Online rematch protocol

Each client sends `match:rematch` with an explicit boolean request value. The room checks the sender's assigned slot and only accepts requests after a terminal result while both players remain connected. The server tracks both requests. When both are true, it resets authoritative health, positions, combat state, and match timer, then starts the normal countdown. Client-reported match state is not used to decide a rematch. If a player leaves while the other has requested, the server publishes an abandoned result and closes the room.

## Verification

Run `npm run typecheck`, `npm run test:unit`, `npm run test:e2e`, and `npm run build` from the repository root. Browser tests use the local Vite and Colyseus services.

Verified in the final run:

- `npm run typecheck` passed for shared, client, and server.
- `npm run test:unit` passed all 37 tests, including audio settings, safe playback failures, cleanup, authoritative room, disconnect, rematch request/cancel, and reset checks.
- `npm run test:e2e` passed all 29 tests. The suite covers Stage 3 movement and animation, Stage 4 attacks/blocking/damage, AI and outcomes, local two-player controls/results/rematch, a two-context online room and authoritative combat/rematch, and Stage 9 UI/audio preferences/pause/results.
- The online browser test uses two independent contexts and verifies create/join, both-ready start, synchronized movement and damage, block chip damage, KO/result, rematch cancellation, mutual agreement, and reset. The server test covers leaving during a one-sided request.
- Stage 9 responsive checks cover the home menu, help, audio, pause, result panels, and the game canvas at 1440×900, 1280×720, 768×1024, and 390×844.
- Result presentation assertions verify SpoonTail's victory animation and KettleRonin's defeat animation from the existing processed metadata. Existing browser tests also cover both characters' movement and attack animations.
- `npm run build` passed for shared, client, and server.

The client build still reports about 1.673 MB minified JavaScript (about 396 KB gzip), above Vite's 500 KB advisory threshold. Most of the payload is the statically bundled Phaser engine and online client. No code splitting was added because the safe boundary and startup impact were not established by measurement; the single-game build remains stable.

## Known limitations

- Actual sound playback awaits approved local audio assets; preferences and routing are present but silent.
- The game remains keyboard-first. Responsive checks cover the requested narrow and tablet viewports, but touch controls are not part of this stage.
- Online pause is unavailable by design because an individual client cannot pause a server-authoritative match.
- Online browser verification passed locally with two independent contexts. A local test does not verify a deployed multiplayer service.
