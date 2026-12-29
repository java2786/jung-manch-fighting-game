# JUNG MANCH (JM) – CODEX PROMPT 01
## Stage 1: Project Foundation

Act as a Senior Game Software Architect and Senior TypeScript Engineer.
 
Your task is to implement **Stage 1 – Project Foundation only** for Jung Manch, a browser-based 2D arcade fighting game.

The objective is to establish a clean, maintainable and testable foundation for future Phaser gameplay and Colyseus multiplayer development.

**Do not restart planning, redesign the architecture or implement gameplay. Convert the existing project preparation into a working development foundation.**

### 1. Mandatory Repository Inspection

Before modifying anything:

1. Inspect the complete existing project structure.
2. Read these documents in order:
   - AGENTS.md
   - SPEC.md
   - GAME_DESIGN.md
   - ART_GUIDELINES.md
   - IMPLEMENTATION_PLAN.md
   - JUNG_MANCH_DEVELOPER_GUIDE.md (supplementary only)
3. Inspect the existing art-source directory.
4. Check whether a Git repository already exists and inspect its status.
5. Inspect existing package files and implementation before creating replacements.

Follow the authority hierarchy defined in AGENTS.md.

Do not overwrite existing working code or documentation without a technical reason.

If an important conflict or unexpected condition prevents safe implementation, report it before making assumptions.

### 2. Environment Inspection

Check and report:

- Operating system.
- Node.js version.
- npm version.
- Git version.
- Existing project structure.
- Existing Git status.

Use compatible, stable versions of the already selected technology stack:

- Phaser 3
- TypeScript
- Vite
- Node.js
- Colyseus
- Vitest
- Playwright

Do not introduce alternative frameworks or upgrade the technology stack unnecessarily.

Document the supported Node.js version.

### 3. Monorepo Setup

Configure npm workspaces for:

- client
- server
- shared

Use the existing project structure where possible.

Target structure:

```text
jung-manch/
├── package.json
├── package-lock.json
├── tsconfig.base.json
├── .gitignore
├── .env.example
├── README.md
├── AGENTS.md
├── SPEC.md
├── GAME_DESIGN.md
├── ART_GUIDELINES.md
├── IMPLEMENTATION_PLAN.md
├── JUNG_MANCH_DEVELOPER_GUIDE.md
├── art-source/
├── client/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── src/
│       ├── main.ts
│       ├── game/
│       │   ├── config/
│       │   └── scenes/
│       │       └── BootScene.ts
│       └── styles/
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── health/
│       └── config/
├── shared/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── types/
│       └── constants/
├── tests/
│   ├── unit/
│   └── e2e/
└── docs/
```

Minor structural adjustments are allowed when technically justified.

Do not create duplicate files or unnecessary folders.

### 4. Root Workspace Configuration

Create reliable npm scripts for:

- Dependency installation.
- Starting the client.
- Starting the backend.
- Starting client and backend together.
- TypeScript checking.
- Unit tests.
- Browser tests.
- Client production build.
- Server production build.
- Building all workspaces.

Ensure all workspace dependencies resolve correctly.

Use actual executable commands, not placeholder scripts.

### 5. Phaser Client Foundation

Create a working Phaser 3 + TypeScript + Vite application.

Requirements:

1. Configure Phaser correctly.
2. Create BootScene.
3. Initialize the Phaser game.
4. Configure responsive canvas scaling.
5. Select a suitable initial game resolution.
6. Display `JUNG MANCH`.
7. Display `Project Foundation – Stage 1`.
8. Ensure the canvas responds to browser resizing.
9. Prevent unnecessary page scrolling.
10. Handle basic scene lifecycle correctly.

This is a temporary foundation verification screen, not the final game interface.

Do not implement characters, movement, animation, combat or game modes.

### 6. Backend Foundation

Create a Node.js + TypeScript backend compatible with the selected Colyseus architecture.

Requirements:

1. Create the server entry point.
2. Configure environment-based settings.
3. Initialize the backend.
4. Implement a working HTTP health endpoint.
5. Return structured JSON.
6. Handle startup errors.
7. Implement graceful shutdown.
8. Avoid exposing environment secrets.

Use a simple and maintainable architecture.

Colyseus room implementation and multiplayer logic are explicitly excluded from Stage 1.

### 7. Shared Package

Create the shared TypeScript workspace.

Requirements:

- Configure package exports.
- Configure TypeScript compilation.
- Export at least one meaningful shared type.
- Export at least one shared constant.
- Verify imports from both client and server.

Do not introduce combat protocols or multiplayer message contracts yet.

### 8. TypeScript and Code Quality

Configure strict TypeScript settings.

Requirements:

- Enable strict mode.
- Avoid unnecessary any.
- Use meaningful names.
- Centralize configuration.
- Avoid circular dependencies.
- Maintain client/server separation.
- Use environment variables for configurable backend settings.
- Implement appropriate error handling.

Do not overengineer.

### 9. Testing

Configure Vitest and Playwright.

Vitest:

- Implement at least one meaningful unit test for shared functionality.
- Ensure the test actually verifies expected behaviour.

Playwright:

- Configure browser testing.
- Start or connect to the Vite development server reliably.
- Open the actual client.
- Verify the Phaser canvas exists.
- Verify the Stage 1 title is visible.
- Verify the browser test cleans up correctly.

Do not create tests that merely return success.

### 10. Documentation

Create or update the root README.md.

Resolve the existing lowercase readme.md and uppercase README.md naming situation safely. Do not silently delete or lose existing content.

Document:

1. Project overview.
2. Technology stack.
3. Repository structure.
4. Prerequisites.
5. Installation.
6. Environment configuration.
7. Client startup.
8. Server startup.
9. Development commands.
10. Testing commands.
11. Production builds.
12. Current implementation status.
13. Development stage.

Only document features actually implemented.

Clearly identify gameplay, animations, combat and multiplayer as planned features.

Do not duplicate the existing core documentation unnecessarily.

### 11. Original Asset Protection

The art-source directory contains original reference assets.

Mandatory:

- Never modify original images.
- Never overwrite original assets.
- Never copy preview images into production public assets.
- Never extract character frames in Stage 1.
- Never create animation metadata.
- Never generate replacement artwork.
- Never assume preview images are valid sprite atlases.
- Do not process or integrate the dojo arena.

The selected arena is:

`art-source/arenas/dojo-arena.png`

Verify original asset integrity by comparing file hashes before and after implementation.

### 12. Explicit Exclusions

Do not implement:

- Main game menu.
- Character selection.
- Character rendering.
- Movement or jumping.
- Crouching or blocking.
- Punching or kicking.
- Combat engine.
- Hitboxes or hurtboxes.
- Health bars or match timer.
- AI opponent.
- Practice Mode.
- Local multiplayer.
- Online multiplayer.
- Colyseus rooms.
- Room codes.
- Audio.
- Deployment.

These belong to subsequent stages.

### 13. Verification and Acceptance Criteria

Execute the actual commands and verify:

| Requirement | Expected result |
|---|---|
| npm workspace installation | PASS |
| Client startup | PASS |
| Phaser initialization | PASS |
| Phaser canvas in browser | PASS |
| Temporary title visible | PASS |
| Responsive canvas | PASS |
| Backend startup | PASS |
| Health endpoint | PASS |
| Shared package imports | PASS |
| TypeScript checks | PASS |
| Vitest | PASS |
| Playwright | PASS |
| Client production build | PASS |
| Server production build | PASS |
| Original asset integrity | PASS |

Use only these statuses:

- PASS
- FAIL
- NOT TESTED

Do not claim completion based only on code inspection.

Fix implementation-related failures. Do not weaken tests to obtain passing results.

### 14. Completion Report

Provide:

1. Implementation status.
2. Environment versions.
3. Workspace architecture summary.
4. Files created.
5. Files modified.
6. Dependencies and versions.
7. Commands executed.
8. Test results.
9. Client build results.
10. Server build results.
11. Health endpoint verification.
12. Browser verification.
13. Asset integrity verification.
14. Acceptance criteria status.
15. Known issues.
16. Exact commands to run the application locally.

Include actual verification evidence where practical.

### 15. Stop Condition

Implement Stage 1 only.

Do not automatically begin Stage 2.

Do not add features outside this scope.

After completing the implementation and reporting results, stop and wait for approval.

**Primary objective:** Establish a reliable Phaser 3 + TypeScript + Vite client, Node.js + Colyseus-compatible backend, and shared TypeScript workspace for Jung Manch.

Prioritize working implementation, verified results and maintainable code over unnecessary architecture or documentation.