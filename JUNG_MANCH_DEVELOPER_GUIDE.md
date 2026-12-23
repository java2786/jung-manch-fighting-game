# JUNG MANCH
## Master Project Guide – AI-Assisted Game Development

**Project Status:** Ready for Development  
**Development Tool:** OpenAI Codex  
**Game Type:** 2D Arcade Fighting Game  
**Target:** Browser-based Game  
**Primary Objective:** Build a complete, free, shareable online fighting game and document its creation through a YouTube tutorial series.

---

# DOCUMENT AUTHORITY AND DEVELOPMENT RULES

This file is supplementary project documentation. It provides
project background, vision, and historical context.

The following five documents are the authoritative sources
for implementation:

1. AGENTS.md
2. SPEC.md
3. GAME_DESIGN.md
4. ART_GUIDELINES.md
5. IMPLEMENTATION_PLAN.md

Codex must follow these documents when making implementation
decisions.

In case of any conflict:

- AGENTS.md defines coding instructions and project guardrails.
- SPEC.md defines product scope and functional requirements.
- GAME_DESIGN.md defines gameplay and character requirements.
- ART_GUIDELINES.md defines asset and visual requirements.
- IMPLEMENTATION_PLAN.md defines development stages,
  dependencies, tasks, and acceptance criteria.

JUNG_MANCH_DEVELOPER_GUIDE.md must not override these documents.

If a conflict is identified, report it rather than silently
choosing an interpretation.

The development sequence in IMPLEMENTATION_PLAN.md is the
only authoritative development roadmap.

---

# 1. Project Vision

Jung Manch is an original fighting game featuring anthropomorphic kitchen utensils, fruits and vegetables.

The gameplay will be inspired by classic arcade fighting games such as Street Fighter and Tekken 3.

The game will have detailed, stylized 3D-looking characters presented in a 2D side-view fighting environment.

The game should be enjoyable for children, friends and family.

The project will be developed entirely through AI-assisted coding using OpenAI Codex.

The project owner will primarily provide prompts, execute the application, test the game and record the development process.

## 1.1 Final Game Modes

1. Practice Mode – Player versus Computer.
2. Local Multiplayer – Two players using one computer.
3. Online Multiplayer – Two players using separate computers.

## 1.2 Online Multiplayer Experience

- Player 1 creates a private room.
- The game generates a unique room code.
- Player 1 shares the code.
- Player 2 enters the code from another computer.
- Both players enter the same fighting arena.
- Both players fight in real time.
- The server controls authoritative combat and match results.

No registration, subscription or payment is required.

---

# 2. Technology Stack

| Component | Technology |
|---|---|
| Game engine | Phaser 3 |
| Programming language | TypeScript |
| Frontend build | Vite |
| Backend | Node.js |
| Multiplayer | Colyseus |
| Communication | WebSocket |
| Shared contracts | TypeScript |
| Unit testing | Vitest |
| Browser testing | Playwright |
| Package manager | npm |
| Version control | Git |
| Source repository | GitHub |
| Frontend hosting | Cloudflare Pages |
| Backend hosting | Render |

These technologies are fixed for the project.

Do not replace the game engine, programming language or multiplayer framework during implementation without explicit approval.

---

# 3. Character Roster

The original character lineup contains 13 fighters.

| No. | Character | Category |
|---|---|---|
| 1 | SpoonTail | Utensil |
| 2 | PlateWing | Utensil |
| 3 | GlassRunner | Utensil |
| 4 | KettleRonin | Utensil |
| 5 | PanBrawler | Utensil |
| 6 | BowlMonk | Utensil |
| 7 | TomatoBlaze | Fruit |
| 8 | ChilliKick | Vegetable |
| 9 | PotatoTank | Vegetable |
| 10 | OnionNinja | Vegetable |
| 11 | CarrotSpear | Vegetable |
| 12 | BroccoliBrawler | Vegetable |
| 13 | BananaFlip | Fruit |

## 3.1 Initial Playable Characters

The first release will include:

**SpoonTail**
- Fighting style: Agile Ninja.
- Strength: Speed and quick attacks.
- Special move: Energy-based attack.

**KettleRonin**
- Fighting style: Samurai.
- Strength: Balanced combat and powerful attacks.
- Special move: Blue energy attack.

Both characters have existing animation sprite sheets.

The remaining 11 characters are part of the planned roster but will not block the initial release.

The architecture must support adding new characters through configuration and assets without rewriting the fighting engine.

---

# 4. Existing Character Assets

Two original sprite sheets are available.

## 4.1 SpoonTail

Source file:

`SpoonTail Character Sprite Sheet.png`

Available animation categories:

- Idle: 4 frames.
- Walk: 6 frames.
- Jump: 4 frames.
- Crouch: 2 frames.
- Block: 3 frames.
- Light Punch: 3 frames.
- Heavy Punch: 4 frames.
- Light Kick: 3 frames.
- Heavy Kick: 4 frames.
- Hit: 3 frames.
- Special: 4 frames.
- Victory: 4 frames.
- Defeat: 4 frames.

## 4.2 KettleRonin

Source file:

`KettleRonin Character Sprite Sheet.png`

Available animation categories:

- Idle: 4 frames.
- Walk: 6 frames.
- Jump: 4 frames.
- Crouch: 2 frames.
- Block: 3 frames.
- Light Punch: 3 frames.
- Heavy Punch: 4 frames.
- Light Kick: 3 frames.
- Heavy Kick: 4 frames.
- Hit: 3 frames.
- Special: 4 frames.
- Victory: 4 frames.
- Defeat: 4 frames.

## 4.3 Asset Processing Rules

The existing images must be used as the original source assets.

Important restrictions:

1. Do not regenerate the character artwork.
2. Do not redesign the characters.
3. Do not replace the characters with generic sprites.
4. Preserve the original source images.
5. Extract individual animation frames programmatically.
6. Identify actual frame boundaries rather than assuming a uniform grid.
7. Exclude labels and numbering.
8. Preserve special attack effects.
9. Preserve character proportions.
10. Prepare Phaser-compatible animation assets.
11. Document any imperfect extraction.
12. Validate animations visually in the browser.

Image generation is not part of the required development workflow.

If an existing animation cannot be extracted reliably, report the problem instead of silently replacing it.

---

# 5. Initial Game Features

## 5.1 Main Menu

- Game logo.
- Practice Mode.
- Local 2 Player.
- Online Multiplayer.
- How to Play.
- Sound Settings.
- Credits.

## 5.2 Character Selection

- Display SpoonTail and KettleRonin.
- Display character artwork.
- Display character names and fighting styles.
- Allow player selection.
- Confirm selections before starting.

## 5.3 Fighting Arena

- One original fighting environment.
- Two fighters.
- Health bars.
- Countdown timer.
- Player indicators.
- Pause functionality.
- Match result screen.

## 5.4 Fighting Controls

Player 1:

| Key | Action |
|---|---|
| A | Move left |
| D | Move right |
| W | Jump |
| S | Crouch |
| J | Light punch |
| K | Kick |
| L | Special attack |
| Left Shift | Block |

Player 2:

| Key | Action |
|---|---|
| Left Arrow | Move left |
| Right Arrow | Move right |
| Up Arrow | Jump |
| Down Arrow | Crouch |
| Numpad 1 | Punch |
| Numpad 2 | Kick |
| Numpad 3 | Special attack |
| Numpad 0 | Block |

## 5.5 Combat Mechanics

Initial health: 100 points per fighter.

| Attack | Damage |
|---|---:|
| Light Punch | 5 |
| Heavy Punch | 10 |
| Light Kick | 7 |
| Heavy Kick | 12 |
| Special Attack | 20 |

Implement:

- Attack startup frames.
- Attack active frames.
- Attack recovery frames.
- Hitbox and hurtbox detection.
- Blocking and damage reduction.
- Attack cooldowns.
- Hit reactions.
- Knockout.
- Victory and defeat.

Combat values must be configurable.

## 5.6 Computer Opponent

Create a rule-based opponent supporting:

- Approach.
- Retreat.
- Attack.
- Block.
- Jump.
- Recovery.

The AI must use the same combat rules as human players.

## 5.7 Online Multiplayer

Use Colyseus private rooms.

Each room supports exactly two players.

The server is authoritative for:

- Player membership.
- Match state.
- Attack validation.
- Collision.
- Damage.
- Health.
- Match timer.
- Winner determination.

Support:

- Room creation.
- Room code joining.
- Waiting for opponent.
- Player connection status.
- Real-time movement synchronization.
- Attack synchronization.
- Health synchronization.
- Rematch.
- Disconnection handling.
- Room cleanup.

---

# 6. Technical Architecture

Use a monorepo structure.

```text
jung-manch/
│
├── JUNG_MANCH_DEVELOPER_GUIDE.md
├── AGENTS.md
├── README.md
│
├── client/
│   ├── src/
│   │   ├── scenes/
│   │   ├── characters/
│   │   ├── combat/
│   │   ├── controllers/
│   │   ├── multiplayer/
│   │   ├── animation/
│   │   ├── audio/
│   │   ├── ui/
│   │   └── config/
│   │
│   └── public/
│       └── assets/
│           ├── characters/
│           │   ├── spoontail/
│           │   └── kettleronin/
│           ├── backgrounds/
│           ├── effects/
│           ├── audio/
│           └── ui/
│
├── server/
│   └── src/
│       ├── rooms/
│       ├── combat/
│       ├── game/
│       ├── validation/
│       └── config/
│
├── shared/
│   ├── types/
│   ├── constants/
│   └── protocol/
│
├── tests/
│   └── e2e/
│
└── docs/
    ├── asset-processing.md
    ├── game-controls.md
    ├── multiplayer-protocol.md
    └── deployment-guide.md
```

## 6.1 Architecture Rules

- Separate client, server and shared responsibilities.
- Keep combat logic testable independently of rendering.
- Use reusable Fighter and CombatSystem modules.
- Keep player and AI controllers separate.
- Use data-driven character configurations.
- Use explicit character state machines.
- Keep server-side combat authoritative.
- Avoid unnecessary abstractions.
- Do not introduce a database or authentication system.

---

# 7. Development Sequence

The detailed development roadmap is maintained exclusively
in IMPLEMENTATION_PLAN.md.

Codex must follow the stages, dependencies, tasks, and
acceptance criteria defined in IMPLEMENTATION_PLAN.md.

Do not use any development sequence described in this
supplementary guide as an alternative roadmap.

Before implementing a stage:

1. Read the corresponding stage in IMPLEMENTATION_PLAN.md.
2. Review its tasks and acceptance criteria.
3. Implement only the requested stage.
4. Verify the acceptance criteria before proceeding.

Do not skip stages or begin later-stage functionality
without approval.

---

# 8. Codex Development Instructions

Codex is responsible for implementing the application.

The project owner will provide prompts and execute the application.

For every development task:

1. Read AGENTS.md.
2. Read the relevant sections of SPEC.md.
3. Read the relevant sections of GAME_DESIGN.md.
4. Read the relevant sections of ART_GUIDELINES.md.
5. Read the requested stage in IMPLEMENTATION_PLAN.md.
6. Use JUNG_MANCH_DEVELOPER_GUIDE.md only for supplementary context.
7. Inspect the existing source code and assets.
8. Implement only the requested functionality.
9. Preserve existing working features.
10. Write and execute relevant tests.
11. Verify the production build where applicable.
12. Report all changes and verification results.
13. Wait for the next prompt.

Never claim a feature works without testing it.

Never remove tests to make a build pass.

Never silently replace existing artwork.

Never change the selected technology stack.

Never introduce unnecessary features.

## Mandatory Completion Report

Every Codex task must report:

- Implementation status.
- Features implemented.
- Files created.
- Files modified.
- Tests executed.
- Test results.
- Known issues.
- Acceptance criteria status.
- Manual verification instructions.
- Next development stage.

---

# 9. YouTube Development Series

The development process will be recorded as an AI-assisted game development tutorial.

The complete development can be recorded over multiple sessions and edited into a one-hour comprehensive video.

Suggested series:

1. Building a Fighting Game with AI.
2. Creating the Game Architecture.
3. Using Existing Character Sprite Sheets.
4. Creating the Fighting Arena.
5. Implementing Character Movement.
6. Building the Combat Engine.
7. Implementing Computer Opponents.
8. Creating Local Multiplayer.
9. Building Online Multiplayer.
10. Synchronizing Two Computers.
11. Completing the Game Interface.
12. Testing and Deploying the Game.

For each recording:

- Show the prompt.
- Show Codex implementation.
- Run the application.
- Test the functionality.
- Demonstrate the result.
- Introduce the next development task.

Do not misrepresent unfinished features as completed.

---

# 10. Final Release Acceptance Criteria

The project is complete when:

1. The public game URL works.
2. SpoonTail is playable.
3. KettleRonin is playable.
4. Both character animations work.
5. Practice Mode works.
6. Local 2 Player works.
7. Online private rooms work.
8. Two independent computers can join a match.
9. Movement synchronizes.
10. Combat synchronizes.
11. Damage and health are server-authoritative.
12. Special attacks work.
13. The match timer works.
14. Victory and defeat work.
15. Rematch works.
16. Disconnection is handled.
17. Sound settings work.
18. Automated tests pass.
19. Production builds pass.
20. The deployed game is publicly accessible.

---

# 11. Project Constraints

The project is intended to be a free, enjoyable game.

Do not implement:

- Payment systems.
- Advertisements.
- Subscriptions.
- User accounts.
- In-game purchases.
- Persistent player profiles.
- Ranking databases.
- Voice chat.
- Complex story campaigns.

The initial release should focus on a complete and reliable fighting experience.

---

# 12. Project Starting Point

The following source assets are already available:

1. SpoonTail Character Sprite Sheet.
2. KettleRonin Character Sprite Sheet.
3. Original Utensils, Fruits and Vegetables character lineup poster.

The two sprite sheets are the initial animation sources.

No additional character artwork generation is required for the first development phase.

## First Development Task

The Stage 0 project preparation is already completed.

The project owner must open the `jung-manch/` root directory in OpenAI Codex.

Before implementation:

1. Read AGENTS.md.
2. Read SPEC.md.
3. Read GAME_DESIGN.md.
4. Read ART_GUIDELINES.md.
5. Read IMPLEMENTATION_PLAN.md.
6. Inspect the existing project structure and source assets.

Begin with **Stage 1 – Project Foundation**, as defined in IMPLEMENTATION_PLAN.md.

Do not copy, modify, extract, or process character artwork during Stage 1.

Original source artwork must remain under `art-source/`.

Character asset inspection and processing belong exclusively to Stage 2.

Do not implement combat, character movement, AI, or multiplayer gameplay during Stage 1.

Follow the stage acceptance criteria and stop after completing Stage 1.

**The goal is to build Jung Manch incrementally, with a fixed architecture, verified development stages and a complete publicly shareable online fighting game.**