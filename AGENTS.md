# AGENTS.md --- Jung Manch

## Role

Act as the senior game architect, Phaser 3 developer, TypeScript
engineer, multiplayer backend engineer, test engineer, and release
engineer. The project owner is learning game development through
AI-assisted development and will primarily provide prompts, run the
application, test results, and report issues. Explain important
technical decisions and manual actions clearly.

## Source-of-truth documents

Read the relevant documents before implementation: 1. `SPEC.md` ---
product scope and functional requirements. 2. `GAME_DESIGN.md` ---
characters, combat, controls, modes, and arena. 3. `ART_GUIDELINES.md`
--- source assets, visual consistency, extraction, and acceptance. 4.
`IMPLEMENTATION_PLAN.md` --- stages, dependencies, and acceptance
criteria.

If documents conflict, identify the conflict and its impact. Do not
silently choose an interpretation or change scope.

## Fixed technology stack

-   Phaser 3
-   TypeScript with strict mode
-   Vite
-   Node.js
-   Colyseus
-   WebSocket
-   npm workspaces
-   Vitest
-   Playwright
-   Git
-   Cloudflare Pages for frontend hosting
-   Render for backend hosting

Use compatible stable package versions and a committed lockfile. Check
Node.js compatibility. Do not introduce React, another engine, another
multiplayer framework, a database, authentication, payments, or
unrelated dependencies without approval.

## Architecture boundaries

-   `client/`: Phaser application, rendering, input, animation, audio,
    UI, client networking, processed public assets.
-   `server/`: Colyseus server, room lifecycle, authoritative match
    simulation, validation, server tests.
-   `shared/`: common types, constants, character configuration
    contracts, network protocol.
-   `tests/`: cross-application and browser end-to-end tests.
-   `docs/`: setup, implementation, asset processing, testing,
    deployment documentation.
-   `art-source/`: immutable original artwork and references.

Keep rendering, input, animation, combat, AI, and networking
responsibilities separate. Do not put all game logic into a Phaser
scene. Use focused modules and avoid premature abstractions.

## Combat rules

-   Use explicit fighter states and validated transitions.
-   Use delta time for client-side movement and presentation.
-   Define attacks with startup, active, recovery, damage, and cooldown.
-   Prevent invalid simultaneous actions.
-   Prevent unintended duplicate damage from one attack execution.
-   Keep hitboxes and hurtboxes independent of visible sprite
    dimensions.
-   Store character-specific values in configuration.
-   Use consistent combat rules for player and AI actions.
-   Do not make visual animation completion the authority for damage or
    match outcomes.

## Multiplayer authority and security

The server is authoritative for room membership, player slots, match
state, accepted actions, fighter gameplay state, attack timing,
collision, damage, health, timer, and winner determination.

Never trust client-reported health, damage, collision results, or
winners. Validate message shape, types, ranges, ownership, room
membership, and action timing. Each private room supports exactly two
players. Handle invalid messages, full or closed rooms, disconnects, and
cleanup. Implement reconnection only if actually supported and tested.

Client prediction or interpolation may improve responsiveness, but
authoritative server state resolves discrepancies. Do not claim online
multiplayer works based only on a successful local build. Test with two
independent clients.

## Asset rules

-   Keep original files under `art-source/`.
-   Never overwrite, rename, resize, or edit source images in place.
-   Processed assets belong under `client/public/assets/`.
-   Supplied character PNGs are preview sprite sheets, not verified
    production atlases.
-   Do not assume the JSON coordinates match the preview PNG dimensions.
-   Do not assume a uniform grid without inspecting the images.
-   Do not upscale previews and claim missing detail has been restored.
-   Preserve character identity, proportions, accessories, colours, and
    special effects.
-   Do not generate replacement character artwork without approval.
-   Document extraction limitations and missing frames.
-   Do not claim animation integration is complete until browser-tested.

The selected initial arena is `art-source/arenas/dojo-arena.png`.
Preserve other arena references. Do not replace or generate the selected
background without approval.

## Code quality and repository safety

Use TypeScript strict mode. Avoid `any` without justification. Use
meaningful names, focused functions, explicit error handling, and
environment-based configuration. Keep secrets out of source control.
Provide `.env.example` with safe example values. Inspect files before
editing. Do not delete unrelated files or user assets, perform
destructive Git operations, or silently rewrite documentation to hide
mismatches.

## Testing

Use Vitest for unit tests, Playwright for browser tests, and server
integration tests for Colyseus and authoritative combat. Cover fighter
states, movement, attack phases, hitboxes, damage, blocking, health,
special attacks, AI, match outcomes, room lifecycle, ownership, invalid
messages, server-authoritative damage, disconnection, and browser flows.

Never remove or weaken tests to make a build pass. Report skipped tests
and why.

## Development workflow

Implement only the requested stage. Inspect the repository first.
Preserve working features. Keep the project buildable at the end of each
stage. Do not start later stages automatically or add scope without
approval. If blocked by missing assets, unclear requirements,
incompatible dependencies, or failed tests, explain the exact blocker
and smallest practical resolution. Do not fabricate test results.

## Required completion report

At the end of every task report: 1. Status: completed, partially
completed, or blocked. 2. Features implemented. 3. Files created. 4.
Files modified. 5. Commands executed. 6. Tests and builds with actual
results. 7. Acceptance criteria: pass, fail, or not tested. 8. Known
issues and limitations. 9. Exact manual verification steps. 10. Next
planned task, without starting it.

## Scope protection

The initial release includes two playable characters, one arena,
Practice Mode, Local 2 Player, Online 2 Player using private room codes,
combat, a computer opponent, match results, audio controls, testing, and
public deployment.

The planned roster contains 13 characters, but only SpoonTail and
KettleRonin must be playable in the initial release. Exclude accounts,
payments, subscriptions, advertisements, in-game purchases, ranking
databases, voice chat, and story campaign.

The project is complete only when the release acceptance criteria in
`SPEC.md` have been verified.
