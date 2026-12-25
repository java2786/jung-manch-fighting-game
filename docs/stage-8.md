# Stage 8 — Server-authoritative online combat

Date: 2026-12-24  
Status: completed; automated validation passed.

## Architecture and shared rules

`shared/` now owns the pure `FighterModel`, attack definitions, `Combatant`, and `CombatEngine` implementations. The client imports the same modules through small compatibility exports, so offline combat keeps the same rule code. `PrivateDuelRoom` constructs its own combatants for each room. The browser sends controls and renders the synchronized Schema state; it does not simulate online movement, attacks, damage, timer, or outcomes.

`OnlineLobbyState` extends the Stage 7 lobby Schema with `matchPhase`, countdown and timer values, result text, and two `OnlineFighterState` objects. Fighter state publishes character ID, position, vertical velocity, grounded/facing/movement/combat/attack state, and health. The server assigns slots from authenticated Colyseus session membership. Player 1 is SpoonTail; Player 2 is KettleRonin.

## Input and simulation

The browser sends `player:input` at most every 50 ms (20 Hz), with an increasing safe integer sequence, horizontal direction, jump edge, crouch/block held state, and one attack edge. The exact message shape and every field are validated. Ownership is derived from `client.userData.slot`; the payload has no player slot. Stale/duplicate sequence numbers are ignored, messages above 60 per second are dropped, and attack cooldowns are enforced by the shared `Combatant` implementation. Window blur resets held browser inputs.

Colyseus drives one room simulation callback at a configurable 20–120 Hz (60 Hz by default). The server uses a fixed-step accumulator, clamps long callback gaps, and runs Stage 3 movement values (320 speed, -760 jump velocity, 1900 gravity, 590 ground line) with arena limits and 94 px fighter separation. Facing, attack phases, hitboxes/hurtboxes, blocking, chip damage, hit stun, knockback, health, timer, KO and timeout outcomes all come from shared Stage 3/4 code or the room simulation. The match defaults to a three-second countdown and 90-second timer. `SIMULATION_TICK_RATE`, `MATCH_COUNTDOWN_SECONDS`, and `MATCH_DURATION_SECONDS` configure those server values within validated ranges. Schema patches publish state at the Colyseus patch cadence; the client interpolates displayed positions toward each server state and never writes those values back to gameplay.

## Lifecycle, disconnects, and security

Both players must be connected and ready before the room initializes and starts. The public room code and first/second slots remain server controlled. A leaving player immediately loses its input state and pauses simulation under `PLAYER_DISCONNECTED`. The other player may rejoin the same private room code within 10 seconds; the server fills the vacant slot and resumes the previous countdown/fighting phase with retained health/positions/timer. Expiry publishes `MATCH_ABANDONED` with a disconnect reason and no winner, then closes the room. Room disposal clears idle and disconnect timers.

Gameplay input has exactly six permitted fields. Forged health, damage, winner, position, slot, or extra fields fail shape validation. No client message can set health, collision results, timer, match phase, or result. Inputs after a terminal phase are ignored. The development diagnostics panel is enabled with `?netdebug` and reports connection, room code, assigned slot, measured ping/pong RTT, received update count, and age of the last state update.

## Tests and limitations

The server integration test uses two independent Colyseus clients against a real local server. It covers assignment, initialization, authoritative movement replication, forged and stale input rejection, and disconnect pause/rejoin with retained state. Browser coverage uses two separate Playwright contexts and the real server for lobby handoff, countdown, both directions of movement and attacks, jump, crouch, health replication, block chip damage, and the existing lobby rejection flows.

Final validation: `npm run test:unit` passed (6 files, 33 tests); `npm run test:e2e` passed (27 tests, serial Playwright workers); `npm run typecheck` passed for shared, client, and server; `npm run build` passed for shared, client, and server; and `git diff --check` passed. The server suite includes real two-client configured-timeout and KO matches and verifies both clients receive the same result. The client bundle remains above Vite's 500 kB warning threshold (about 1.66 MB minified). Original artwork was unchanged.

There is no client-side prediction; interpolation follows server snapshots. Online rematch is not included in this stage; players can leave and create/join a new room. Automated online tests cover KO, timeout draw, and reconnect restoration, but do not wait through disconnect grace expiry; that expiry branch remains a manual verification item. The shared character frames remain the Stage 2B preview-derived assets described in `docs/asset-processing.md`. Latency diagnostics are approximate and intended only for development.
