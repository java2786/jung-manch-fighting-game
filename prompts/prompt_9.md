# JUNG MANCH (JM) – CODEX PROMPT 09
## Stage 7: Online Multiplayer Rooms and Lobby

Act as a Senior Multiplayer Game Architect and Colyseus / TypeScript Engineer.

Stages 1–6 are completed.

Implement Stage 7 – Online Multiplayer Rooms and Lobby.

**Objective:** Allow two players on separate computers or browsers to connect to the same private online room using a room code and prepare to start a match.

Use the existing technology stack:

- Phaser 3
- TypeScript
- Vite
- Node.js
- Colyseus
- WebSocket
- npm workspaces
- Shared TypeScript package

Do not introduce another multiplayer framework, database or unnecessary service.

This stage establishes room connectivity and lobby functionality. Actual server-authoritative gameplay and combat synchronization belong to Stage 8.

## 1. Mandatory documentation and repository inspection

Read:

- AGENTS.md
- SPEC.md
- GAME_DESIGN.md
- IMPLEMENTATION_PLAN.md
- docs/stage-3.md
- docs/stage-4.md
- docs/stage-5.md
- docs/stage-6.md

Inspect the existing:

- Client architecture.
- Server entry point.
- Colyseus installation and configuration.
- Shared package.
- FightingScene.
- MatchManager.
- PlayerController.
- ControllerMappings.
- Existing game mode selection.
- Existing tests.

Understand the current implementation before modifying anything.

Preserve all working single-player and local two-player functionality.

Do not redesign the project architecture unnecessarily.

## 2. Online game mode

Add a third game mode:

1. Single Player – Player 1 vs AI.
2. Local Two Player – Two players on one computer.
3. Online Two Player – Two players connected through a private room.

Integrate online mode into the existing mode-selection flow.

Online mode must not start a local match.

When Online Two Player is selected, show the online lobby interface.

Do not allow local keyboard controls or AI to control the remote opponent.

## 3. Colyseus server architecture

Use the existing Node.js and Colyseus backend.

Create a dedicated online room implementation.

The room must support exactly two players.

Responsibilities:

- Create private rooms.
- Generate unique room codes.
- Allow a second player to join using a room code.
- Reject invalid room codes.
- Reject joining full rooms.
- Track room membership.
- Track player connection status.
- Track player readiness.
- Notify clients when lobby state changes.
- Handle player departure.
- Clean up empty or abandoned rooms.

Keep room logic separate from the HTTP health endpoint.

Do not add a database.

Use in-memory room management supported by Colyseus.

## 4. Private room codes

Implement room-code generation.

Requirements:

- Codes should be short and easy to communicate verbally.
- Use uppercase alphanumeric characters.
- Avoid confusing characters such as O/0 and I/1.
- Ensure codes are unique among active rooms.
- Validate codes on the server.
- Never trust a client-supplied room code without checking it.
- Remove expired or abandoned room codes.

Use a cryptographically secure random source for code generation.

Do not expose internal Colyseus room IDs as the public room code unless technically necessary.

The room code must be sufficient for the second player to join.

## 5. Lobby state

Implement a shared, typed lobby state.

At minimum, represent:

- Public room code.
- Room status.
- Player 1 connection status.
- Player 2 connection status.
- Player 1 ready status.
- Player 2 ready status.
- Number of connected players.
- Whether the match can start.

Use Colyseus state synchronization for lobby information.

Keep shared contracts in the existing shared package.

Do not duplicate shared types independently in the client and server.

The server must remain authoritative for room membership, readiness and lobby status.

## 6. Room lifecycle

Implement these lifecycle states:

- WAITING_FOR_PLAYER
- BOTH_PLAYERS_CONNECTED
- READY_TO_START
- MATCH_STARTING
- CLOSED

Requirements:

- Room creator becomes Player 1.
- Second participant becomes Player 2.
- A third participant must be rejected.
- A player can mark themselves ready or not ready.
- The match can start only when both players are connected and ready.
- A player leaving before match start must update lobby state.
- An abandoned room must be cleaned up.
- Invalid state transitions must be rejected by the server.

Do not implement the actual online combat match in this stage.

## 7. Client online lobby interface

Create a clean lobby interface consistent with the existing Jung Manch visual style.

Provide:

### Create Room

- Create a private room.
- Display the generated room code.
- Display Player 1 connection status.
- Wait for Player 2.

### Join Room

- Enter a room code.
- Validate the code format.
- Join the requested room.
- Display a useful error for invalid or full rooms.

### Lobby

Display:

- Room code.
- Player 1 status.
- Player 2 status.
- Connection status.
- Ready status.
- Ready / Not Ready control.
- Leave Room control.

The interface must update automatically when the other player joins, leaves or changes readiness.

Both players must see consistent lobby state.

Provide clear loading and error states.

Do not build a final production menu or add unnecessary visual effects.

## 8. Match-start handshake

When both players are connected and ready:

1. The server validates the room state.
2. The server transitions the room to READY_TO_START.
3. The server notifies both clients.
4. Both clients receive the same match-start notification.
5. The room enters MATCH_STARTING.

For this stage, display a simple match-ready confirmation.

Do not start the existing local FightingScene as if it were an online match.

Do not simulate remote gameplay locally.

The actual online match initialization and authoritative synchronization belong to Stage 8.

## 9. Network handling

Implement appropriate handling for:

- Connection failure.
- Invalid room code.
- Full room.
- Room closed.
- Unexpected disconnection.
- Player leaving.
- Server unavailable.
- Duplicate readiness messages.

Provide useful error messages.

Ensure room cleanup and client disconnection are handled correctly.

Consider a short reconnection grace period for temporary network interruptions if supported cleanly by the existing Colyseus version.

Do not implement full match reconnection or state restoration; those belong to later online synchronization work.

## 10. Security and validation

Validate all client messages on the server.

Never trust the client to:

- Assign player slots.
- Change another player's ready status.
- Change room membership.
- Declare the room ready.
- Start a match without server validation.

Prevent:

- Third-player joining.
- Invalid state transitions.
- Unauthorized room operations.
- Malformed room codes.
- Duplicate player assignments.

Do not expose secrets or internal server configuration.

## 11. Testing

Create meaningful automated tests.

### Server and room tests

Test:

- Room creation.
- Unique room-code generation.
- Valid room joining.
- Invalid room-code rejection.
- Full-room rejection.
- Player slot assignment.
- Lobby state synchronization.
- Ready and not-ready transitions.
- Match-start validation.
- Player departure.
- Room cleanup.
- Invalid message rejection.
- Connection and disconnection handling.

Use two independent Colyseus clients for integration tests.

Do not test multiplayer using two simulated player objects inside one client.

### Client tests

Test:

- Create Room flow.
- Join Room flow.
- Invalid code validation.
- Lobby state rendering.
- Ready control.
- Leave Room.
- Connection errors.
- Match-ready notification.

### End-to-end tests

Use two independent browser contexts or browser pages.

Verify:

1. Browser A creates a room.
2. Browser A receives a room code.
3. Browser B joins using that code.
4. Both browsers display the same lobby.
5. Both players can toggle readiness.
6. The server starts the match-ready handshake only when both are ready.
7. A third browser cannot join the full room.
8. A player leaving updates the other player's lobby.
9. Single Player mode still works.
10. Local Two Player mode still works.

Tests must verify real server-mediated room state, not mocked client-only state.

## 12. Documentation and configuration

Create:

`docs/stage-7.md`

Document:

- Colyseus room architecture.
- Room-code generation.
- Shared lobby contracts.
- Room lifecycle.
- Player assignment.
- Readiness protocol.
- Connection handling.
- Security validation.
- Test results.
- Known limitations.

Update README.md with:

- Backend startup instructions.
- Online multiplayer setup.
- Room creation instructions.
- Room joining instructions.
- Local development connection configuration.

Update `.env.example` if necessary.

Keep the backend URL configurable so the client can later connect to a deployed server.

Do not hardcode localhost into production configuration.

## 13. Deployment readiness

Prepare configuration for eventual deployment to Render.

Requirements:

- Configurable server port.
- Configurable client connection URL.
- Appropriate WebSocket support.
- Appropriate CORS configuration for the client origin.
- No hardcoded production secrets.

Do not deploy the application in this stage.

Do not introduce additional infrastructure.

## 14. Acceptance criteria

Stage 7 is complete when:

1. Online Two Player mode is available.
2. Player 1 can create a private room.
3. A valid room code is generated.
4. Player 2 can join using the room code.
5. A third player is rejected.
6. Both players see synchronized lobby state.
7. Both players can independently change readiness.
8. Match-start handshake requires both players ready.
9. Invalid room codes are rejected.
10. Player departure updates the lobby.
11. Abandoned rooms are cleaned up.
12. Connection errors are handled.
13. Two independent clients can complete the lobby workflow.
14. Single Player mode still works.
15. Local Two Player mode still works.
16. Existing tests pass.
17. New multiplayer tests pass.
18. TypeScript checks pass.
19. Production builds pass.
20. Original artwork remains unchanged.

## 15. Strict scope restrictions

Do not implement:

- Server-authoritative fighter movement.
- Online position synchronization.
- Online attack synchronization.
- Online hit detection.
- Online damage calculation.
- Online combat state synchronization.
- Online health synchronization.
- Lag compensation.
- Rollback networking.
- Match reconnection with state restoration.
- Online rematch gameplay.

These belong to Stage 8.

Do not implement accounts, databases, leaderboards, ranking systems or voice chat.

Do not modify original artwork.

Do not weaken existing tests.

Do not refactor unrelated systems.

Complete Stage 7 only.

## 16. Completion report

Provide:

1. Implemented features.
2. Files created and modified.
3. Room architecture.
4. Room-code generation strategy.
5. Lobby state structure.
6. Player assignment rules.
7. Readiness and match-start handshake.
8. Connection handling.
9. Security validation.
10. Unit and integration test results.
11. Two-client browser test results.
12. TypeScript and production build results.
13. Known limitations.
14. Instructions for running and manually testing online rooms locally.

Mark each acceptance criterion PASS, FAIL or NOT TESTED.

Stop after Stage 7. Do not begin Stage 8.

**Primary objective: Establish reliable private online rooms and a synchronized two-player lobby using Colyseus, without implementing online combat yet.**