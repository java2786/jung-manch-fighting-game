# Jung Manch --- Implementation Plan

## 1. Delivery approach

Develop Jung Manch incrementally using Codex. Each stage must leave
the repository buildable and testable.

The architecture and technology stack are established at the start.
Stages add capabilities without replacing the selected engine, language,
or multiplayer framework.

Do not begin a later stage until the current stage's acceptance criteria
have been reviewed.

## 2. Stage 0 --- Project preparation

### Tasks

-   Create the project root.
-   Add `AGENTS.md`, `SPEC.md`, `GAME_DESIGN.md`, `ART_GUIDELINES.md`, and `IMPLEMENTATION_PLAN.md`.
-   Preserve the original corrected character asset ZIP if available.
-   The five extracted reference files are sufficient when the original ZIP is unavailable.
-   Extract five asset reference files under `art-source/package/`.
-   Place original arena images under `art-source/arenas/`.
-   Confirm `dojo-arena.png` as the selected source background.
-   Open the project root in Codex.

### Acceptance criteria

-   All five Markdown documents exist in the root.
-   Original asset ZIP is preserved if available.
-   Five expected extracted reference files are present.
-   Original character and arena images are preserved.
-   Codex opens the project root.

## 3. Stage 1 --- Project foundation

### Tasks

1.  Inspect root documents and existing assets.
2.  Check Node.js, npm, and Git versions.
3.  Initialize npm workspaces.
4.  Create Vite, TypeScript, and Phaser 3 client.
5.  Create Node.js, TypeScript, and Colyseus server.
6.  Create shared TypeScript package.
7.  Configure TypeScript strict mode.
8.  Configure Vitest and Playwright.
9.  Create basic Phaser BootScene and responsive canvas.
10. Create backend health endpoint.
11. Add development and production scripts.
12. Add `.gitignore`, `.env.example`, and `README.md`.
13. Document local setup and commands.

Do not implement combat, animation extraction, AI, local multiplayer, or
online rooms in this stage.

### Acceptance criteria

-   Dependencies install successfully.
-   Client development server starts.
-   Phaser canvas renders.
-   Backend starts.
-   Health endpoint returns success.
-   Shared package can be imported as designed.
-   TypeScript checks pass.
-   Vitest executes.
-   Playwright launches the client.
-   Client and server production builds succeed.
-   Original assets remain unchanged and outside the production public
    bundle.

## 4. Stage 2 --- Asset inspection, processing, and arena

### Tasks

1.  Inspect actual dimensions and content of both preview sheets.
2.  Read asset README and corrected JSON.
3.  Identify actual animation row and frame boundaries.
4.  Extract frames without assuming a uniform grid.
5.  Remove labels and unwanted background artefacts where feasible.
6.  Preserve character artwork and special effects.
7.  Normalize frame canvases and ground alignment where practical.
8.  Generate verified animation metadata.
9.  Build an asset preview/validation scene.
10. Copy selected dojo arena into the client public asset directory.
11. Render both characters and arena in a test scene.

### Acceptance criteria

-   Original sources remain unchanged.
-   Extracted frames are visually inspected.
-   Frame order and counts are documented.
-   Special effects are preserved.
-   Metadata matches actual extracted frames.
-   Both characters can be previewed in browser.
-   Arena renders without distortion.
-   Source limitations are documented.
-   No replacement artwork is generated without approval.

## 5. Stage 3 --- Fighter model, input, and movement

### Tasks

-   Implement shared fighter configuration and runtime models.
-   Implement explicit fighter states.
-   Implement PlayerController.
-   Implement horizontal movement.
-   Implement jump and landing.
-   Implement crouch and block.
-   Implement facing direction.
-   Implement arena boundaries and ground alignment.
-   Handle simultaneous key input and browser focus loss.
-   Connect animation states to movement states.

### Acceptance criteria

-   Both fighters can be controlled independently in local test mode.
-   Movement is delta-time based.
-   Characters remain within arena boundaries.
-   Facing direction updates correctly.
-   Invalid state combinations are prevented.
-   Animation transitions are visually acceptable.
-   Unit tests cover movement and state transitions.

## 6. Stage 4 --- Combat engine

### Tasks

-   Implement attack definitions.
-   Implement startup, active, and recovery phases.
-   Implement hitboxes and hurtboxes.
-   Implement facing-aware collision.
-   Implement damage and health.
-   Implement blocking and damage reduction.
-   Implement cooldowns.
-   Implement light and heavy punches.
-   Implement light and heavy kicks.
-   Implement special attacks.
-   Implement hit reactions and knockout.
-   Add combat feedback and effects.

### Acceptance criteria

-   Attacks only hit during valid active phases.
-   No unintended duplicate damage.
-   Damage follows configuration.
-   Blocking behaves consistently.
-   Health stays within valid limits.
-   Knockout prevents further combat actions.
-   Combat logic is unit-tested.
-   Both characters can complete local combat tests.

## 7. Stage 5 --- Match flow and computer opponent

### Tasks

-   Implement match start and countdown.
-   Implement match timer.
-   Implement win, loss, and draw rules.
-   Implement result screen.
-   Implement rematch reset.
-   Implement AIController and deterministic rule-based behaviour.
-   Implement approach, retreat, attack, block, and recovery decisions.
-   Integrate Practice Mode.

### Acceptance criteria

-   Full player-versus-computer match works.
-   AI respects range, state, and cooldowns.
-   Match ends correctly by knockout or timer.
-   Winner or draw is determined correctly.
-   Rematch resets all relevant state.
-   Tests cover AI and match outcomes.

## 8. Stage 6 --- Local two-player mode

### Tasks

-   Integrate separate Player 1 and Player 2 controllers.
-   Apply specified keyboard mappings.
-   Support simultaneous movement and attacks.
-   Add local character selection.
-   Integrate match and result flow.

### Acceptance criteria

-   Two players control separate fighters on one computer.
-   Inputs do not unintentionally control the other player.
-   Simultaneous actions work.
-   Complete local match and rematch work.
-   Focus loss and key release are handled.
-   Browser tests cover local match flow.

## 9. Stage 7 --- Online multiplayer foundation and lobby

### Tasks

-   Initialize Colyseus room system.
-   Implement private two-player rooms.
-   Implement room creation and unique active room codes.
-   Implement room joining.
-   Implement player slot assignment.
-   Implement room lifecycle states.
-   Implement waiting and ready states.
-   Validate room membership and incoming messages.
-   Handle full, invalid, and closed rooms.
-   Connect client to server.

### Acceptance criteria

-   Room can be created.
-   Second independent client joins by room code.
-   Third client is rejected.
-   Player slots are assigned correctly.
-   Room state is isolated.
-   Invalid messages and room codes are handled.
-   Server and client integration tests pass.

## 10. Stage 8 --- Online synchronization and authoritative combat

### Tasks

-   Define and implement multiplayer input protocol.
-   Synchronize movement and fighter state.
-   Implement interpolation and justified prediction.
-   Validate actions on server.
-   Implement authoritative attack timing and hit validation.
-   Synchronize damage, health, timer, and results.
-   Implement rematch.
-   Handle disconnection and room cleanup.
-   Implement reconnection only if reliable and tested.

### Acceptance criteria

-   Two independent computers join the same match.
-   Both clients observe consistent movement and states.
-   Server validates actions.
-   Clients cannot set their own health or damage.
-   Both clients receive consistent results.
-   Invalid or unauthorized messages are rejected.
-   Disconnect and cleanup are verified.
-   Complete online matches are tested with two independent clients.

## 11. Stage 9 --- Complete interface, audio, and polish

### Tasks

-   Complete main menu.
-   Complete character selection.
-   Complete online lobby presentation.
-   Complete fighting HUD.
-   Add pause and sound settings.
-   Add original or properly licensed sound and music.
-   Integrate victory and defeat animations.
-   Polish transitions and visual feedback.
-   Check readability and desktop responsiveness.

### Acceptance criteria

-   All menu actions work.
-   All three modes are accessible.
-   Connection status and room code are clear.
-   Health and timer are readable.
-   Audio can be muted and adjusted.
-   No critical missing assets or browser console errors remain.

## 12. Stage 10 --- Quality assurance and deployment

### Tasks

-   Run unit tests.
-   Run server integration tests.
-   Run Playwright end-to-end tests.
-   Test all three game modes.
-   Test two independent online clients.
-   Review browser console and server logs.
-   Verify production environment variables.
-   Build and deploy frontend to Cloudflare Pages.
-   Deploy backend to Render.
-   Configure secure WebSocket and allowed origins.
-   Verify live deployment.
-   Document limitations and operating instructions.

### Acceptance criteria

-   Production builds succeed.
-   Public frontend URL works.
-   Deployed backend health endpoint works.
-   Two independent computers complete an online match.
-   Practice and local modes work.
-   Critical tests pass.
-   Known limitations are documented.
-   Release report includes actual URLs and verification evidence.

## 13. Stage execution protocol

For each stage: 1. Read all relevant project documents. 2. Inspect the
current repository. 3. Implement only the requested stage. 4. Run
relevant tests and builds. 5. Fix implementation errors. 6. Report
actual files and results. 7. Mark every acceptance criterion PASS, FAIL,
or NOT TESTED. 8. Stop and wait for approval before proceeding.

Code generation is not proof of completion. Do not silently skip
acceptance criteria.

## 14. YouTube recording approach

Record the development as an AI-assisted tutorial series. The full
development may be captured across multiple sessions and edited into
shorter episodes or a longer one-hour overview.

For each recording, show the prompt, relevant Codex implementation,
application execution, feature testing, and actual result. Clearly
distinguish completed features from planned or unverified features.
