# JUNG MANCH (JM) – CODEX PROMPT 10
## Stage 8: Server-Authoritative Online Combat and Synchronization

Act as a Senior Multiplayer Game Architect, Colyseus Engineer and Real-Time Game Networking Specialist.

Stages 1–7 are completed.

Implement Stage 8 only.

### Primary objective

Transform the existing Stage 7 online lobby into a functional online fighting game.

Two players using separate browsers or computers must be able to fight each other in real time.

The Colyseus server must be authoritative for:

- Match initialization.
- Player assignment.
- Fighter positions.
- Movement and physics.
- Facing direction.
- Combat states.
- Attack execution.
- Hit detection.
- Damage.
- Health.
- Blocking.
- Knockback and hit stun.
- Match timer.
- KO and match results.

Clients send validated player inputs to the server and render synchronized server state.

Do not allow clients to independently decide damage, health, hit results or match outcomes.

Preserve Single Player and Local Two Player modes.

---

## 1. Inspect existing architecture first

Read:

- AGENTS.md
- SPEC.md
- GAME_DESIGN.md
- IMPLEMENTATION_PLAN.md
- docs/stage-7.md
- docs/stage-6.md
- docs/stage-5.md
- docs/stage-4.md
- docs/stage-3.md

Inspect:

- PrivateDuelRoom.ts
- gameServer.ts
- Shared package contracts.
- OnlineLobbyView.ts
- FightingScene.ts
- FighterModel.ts
- Combatant.ts
- CombatEngine.ts
- AttackDefinitions.ts
- MatchManager.ts
- ControllerMappings.ts
- Existing Colyseus client integration.
- Existing multiplayer tests.

Understand the current implementation before changing it.

Reuse existing combat and movement rules wherever practical.

Do not rebuild the project or introduce another multiplayer framework.

Before implementing, identify any incompatibilities between the current client-side game architecture and server-authoritative simulation. Resolve them with the smallest maintainable architectural changes.

Document any important architectural decisions in docs/stage-8.md.

## 2. Server-authoritative architecture

The server is the single source of truth for online matches.

Implement a clear separation between:

**Client responsibilities**
- Capture keyboard input.
- Send input commands to the server.
- Receive synchronized state.
- Render fighter positions and animations.
- Interpolate remote fighter movement for smooth presentation.
- Display health, timer and match results.
- Display connection and latency information where practical.

**Server responsibilities**
- Validate incoming input.
- Assign input to the correct player.
- Simulate fighter movement.
- Apply gravity and ground collision.
- Enforce arena boundaries.
- Calculate facing direction.
- Execute combat state transitions.
- Calculate attack hitboxes and collisions.
- Apply damage, blocking and knockback.
- Update health and match timer.
- Determine KO, victory, defeat and draw.
- Publish authoritative state.

Clients must never send authoritative health, damage, position, winner or hit-confirmation values.

## 3. Shared online contracts

Extend the existing shared TypeScript package.

Define strongly typed contracts for:

- Online player input.
- Player identity and slot.
- Fighter state.
- Movement state.
- Combat state.
- Attack state.
- Health.
- Match state.
- Match timer.
- Match results.
- Network status.
- Input sequence numbers.

Use Colyseus Schema state synchronization where appropriate.

Keep contracts shared between client and server.

Avoid maintaining duplicate definitions in separate packages.

Do not serialize unnecessary internal implementation details.

## 4. Online match initialization

Extend the existing room lifecycle.

When both players are connected and ready:

1. Validate that exactly two players are assigned.
2. Lock the player assignments.
3. Initialize both fighters using the existing character assignments.
4. Initialize health, positions, facing and combat state.
5. Initialize the match timer.
6. Start the authoritative server simulation.
7. Publish the initial match state.
8. Send a synchronized countdown.
9. Transition to FIGHTING.

Use the existing initial characters:

- Player 1: SpoonTail.
- Player 2: KettleRonin.

Do not implement online character selection.

Do not start the match until both players are ready.

Both clients must receive consistent match initialization.

## 5. Authoritative movement simulation

Move online fighter movement calculations to the server.

Support:

- Left movement.
- Right movement.
- Jump.
- Crouch.
- Gravity.
- Ground collision.
- Arena boundaries.
- Facing direction.
- Minimum separation between fighters.
- Valid movement-state transitions.

Use the existing Stage 3 movement values as the initial configuration.

The server should run a consistent fixed-step simulation using a configurable tick rate.

Use an appropriate fixed timestep, such as 60 simulation ticks per second, if compatible with the existing server and Colyseus version.

Do not rely on client frame rate for authoritative movement.

Prevent fighters from:

- Leaving the arena.
- Passing through each other unintentionally.
- Jumping repeatedly while airborne.
- Entering invalid movement states.

## 6. Authoritative combat simulation

Reuse the existing Stage 4 combat rules.

The server must process:

- Light Punch.
- Heavy Punch.
- Light Kick.
- Heavy Kick.
- Special.
- Block.

Preserve the configured damage values and attack definitions.

Implement server-side:

- Attack startup.
- Active phase.
- Recovery.
- Cooldowns.
- Facing-aware hitboxes.
- Hurtbox collision.
- One-hit-per-attack protection.
- Damage calculation.
- Blocking and chip damage.
- Hit stun.
- Knockback.
- Health clamping.

The server must determine whether an attack hits.

Clients may display attack animations, but visual animation completion must not determine whether damage occurs.

Prevent duplicate attack messages and repeated damage caused by network retransmission or held keys.

## 7. Input protocol and validation

Clients should send input-state updates or discrete attack commands.

Use a clearly defined input protocol.

Requirements:

- Validate every message on the server.
- Associate each message with the authenticated Colyseus room session.
- Derive the player slot from server-side room membership.
- Never accept a client-supplied player slot as authority.
- Reject malformed input.
- Reject impossible or invalid state transitions.
- Prevent excessive message rates.
- Use input sequence numbers or equivalent protection against stale and duplicate inputs.
- Handle key release correctly.
- Handle browser focus loss by releasing held inputs.

Movement inputs should not require sending a message for every rendered animation frame.

Choose a sensible input update strategy and document it.

Attack commands must be edge-triggered so holding a key does not generate unlimited attacks.

Do not allow a client to issue inputs for the other player.

## 8. Client synchronization and rendering

Update the existing Phaser online game experience.

Both browsers must render the same authoritative match.

Requirements:

- Render both fighters.
- Render correct movement animations.
- Render attack animations.
- Render block and hit reactions.
- Render knockback.
- Render health bars.
- Render match timer.
- Render countdown and results.
- Render facing direction correctly.

Use interpolation for remote fighter movement where appropriate.

Avoid visible jitter from normal network update intervals.

Avoid excessive snapping between server updates.

Do not allow client-side interpolation to modify authoritative gameplay state.

If prediction is implemented for the local player, keep it strictly visual and reconcile against server updates. Do not add complex rollback networking.

Prefer a reliable and maintainable synchronization model over advanced networking techniques.

## 9. Match timer and results

The server controls the match timer.

Preserve the existing initial 90-second duration and countdown configuration unless the authoritative design documentation specifies otherwise.

The server must determine:

- Player 1 victory.
- Player 2 victory.
- KO.
- Timeout winner.
- Draw.

Both clients must receive the same result.

Stop accepting gameplay input after the match ends.

Prevent duplicate result events.

Do not allow either client to declare itself the winner.

## 10. Connection and room lifecycle

Handle:

- Player disconnect during a match.
- Unexpected network interruption.
- Server shutdown.
- Room closure.
- Player leaving.
- Client reconnect attempts.

Implement a reasonable disconnect grace period if supported cleanly by the existing Colyseus version.

Do not allow a disconnected player to continue sending inputs.

If a player does not reconnect within the configured grace period, use a clearly documented match-abandonment result.

Do not silently award victory before the grace period expires.

Implement safe cleanup of timers, simulation loops and listeners.

Full reconnection with restoration of the previous match state should only be implemented if it can be done reliably without compromising authoritative simulation. Otherwise document it as a remaining limitation rather than implementing a fragile workaround.

## 11. Security and server validation

The server must be authoritative and validate all gameplay messages.

Explicitly verify that clients cannot:

- Set their own health.
- Set opponent health.
- Teleport fighters.
- Change their player slot.
- Declare attacks as successful.
- Apply arbitrary damage.
- Set the match timer.
- Declare a winner.
- Start a match without both players ready.
- Control the opponent.
- Bypass attack cooldowns.

Add tests proving that forged or invalid client messages cannot alter authoritative game state.

Do not trust client-side state or browser instrumentation.

## 12. Network diagnostics

Add a simple development-only network diagnostics panel.

Display:

- Connection status.
- Current room code.
- Assigned player slot.
- Approximate round-trip latency if measurable.
- Server update rate.
- Last received server state update.

Keep the panel optional and out of the normal production presentation.

Do not build a complex analytics system.

## 13. Testing requirements

Multiplayer tests must use two independent Colyseus clients or browser contexts connected to the actual server.

Do not simulate both players using two local objects inside one browser.

### Server unit and integration tests

Test:

- Match initialization.
- Correct player assignment.
- Movement input validation.
- Input ownership.
- Movement boundaries.
- Jump restrictions.
- Facing direction.
- Attack startup, active and recovery.
- Hitbox collision.
- Damage calculation.
- Blocking and chip damage.
- Hit stun and knockback.
- Health clamping.
- Match timer.
- KO and timeout results.
- Duplicate and stale input rejection.
- Malformed message rejection.
- Forged health and damage message rejection.
- Disconnect handling.
- Room cleanup.

### Two-client integration tests

Test:

1. Two clients create and join the same room.
2. Both mark themselves ready.
3. Both receive the same match initialization.
4. Both receive the countdown.
5. Player 1 movement appears in Player 2's browser.
6. Player 2 movement appears in Player 1's browser.
7. Both players can jump and crouch.
8. Player 1 attacks Player 2.
9. Player 2 attacks Player 1.
10. Both clients display consistent health.
11. Blocking works on both sides.
12. Knockback is synchronized.
13. Both clients display the same match timer.
14. KO produces the same winner on both clients.
15. Timeout produces the same result on both clients.
16. Gameplay inputs are rejected after the match ends.
17. Disconnect handling works.

### Browser tests

Use two independent browser contexts.

Verify that two separate browsers can complete a real online match.

Do not rely exclusively on mocked WebSocket messages or hardcoded browser state.

Tests must verify actual server state and synchronized client rendering.

## 14. Performance and stability

Keep the simulation efficient.

Requirements:

- Avoid unnecessary allocations inside the server tick loop.
- Avoid broadcasting unchanged data unnecessarily where practical.
- Clean up room timers and listeners.
- Avoid duplicate simulation loops.
- Avoid duplicate input listeners.
- Handle multiple concurrent rooms independently.
- Keep room state isolated between matches.

Do not optimize prematurely or introduce complex infrastructure.

## 15. Documentation

Create:

`docs/stage-8.md`

Document:

- Server-authoritative architecture.
- Client/server responsibilities.
- Shared contracts.
- Input protocol.
- Server simulation tick rate.
- Movement simulation.
- Combat simulation.
- State synchronization.
- Interpolation strategy.
- Match lifecycle.
- Disconnect handling.
- Security validation.
- Test results.
- Known limitations.

Update README.md with local online-match instructions.

Update `.env.example` if required.

Keep the server and client connection configuration compatible with the existing Stage 7 setup.

## 16. Acceptance criteria

Stage 8 is complete when:

1. Two independent browsers can start an online match.
2. Both players receive the same initial match state.
3. Server-authoritative movement works.
4. Both players see synchronized movement.
5. Jumping and crouching work.
6. Both players can attack.
7. Server-side hit detection works.
8. Damage is calculated only on the server.
9. Blocking and chip damage work.
10. Hit reactions and knockback synchronize.
11. Health values remain consistent.
12. Match timer remains consistent.
13. KO and timeout results remain consistent.
14. Clients cannot forge health, damage or match results.
15. Invalid and duplicate inputs are rejected.
16. Disconnect handling is safe.
17. Existing Single Player mode still works.
18. Existing Local Two Player mode still works.
19. Existing Stage 1–7 tests continue passing.
20. New server and multiplayer tests pass.
21. TypeScript checks pass.
22. Production builds pass.
23. Original artwork remains unchanged.

## 17. Strict scope restrictions

Do not implement:

- Rollback networking.
- Advanced lag compensation.
- Ranked matchmaking.
- Public matchmaking.
- Accounts.
- Databases.
- Leaderboards.
- Voice chat.
- Additional characters.
- Additional arenas.
- Tournament systems.
- Payment systems.
- New artwork.

Do not rewrite the existing combat system without a demonstrated technical need.

Do not weaken or remove existing tests.

Do not implement unrelated refactoring.

Complete Stage 8 only.

## 18. Completion report

Provide:

1. Summary of online gameplay implementation.
2. Files created and modified.
3. Server-authoritative architecture explanation.
4. Simulation tick rate.
5. Input protocol.
6. Movement synchronization approach.
7. Combat synchronization approach.
8. Damage and blocking validation.
9. Match result handling.
10. Disconnect handling.
11. Security test results.
12. Two-client integration test results.
13. Browser test results.
14. TypeScript and build results.
15. Known limitations.
16. Manual instructions to test a complete online match using two browsers or computers.

Mark every acceptance criterion PASS, FAIL or NOT TESTED.

Stop after Stage 8. Do not begin Stage 9.

**Primary objective: Deliver a genuinely playable online Jung Manch match in which two independent clients fight through a server-authoritative Colyseus simulation.**