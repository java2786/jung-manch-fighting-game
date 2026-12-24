# Stage 7 — Online Multiplayer Rooms and Lobby

Date: 2026-12-24  
Status: completed; automated validation passed.

## Architecture

The server uses the existing Colyseus 0.16 core with `@colyseus/ws-transport` and the matching `colyseus.js` 0.16 browser client. The health endpoint and Colyseus matchmaking/WebSocket routes share one HTTP server. `PrivateDuelRoom` owns membership, player slots, ready state, lobby lifecycle, and idle cleanup. Room codes and room state are memory-only; no database is used.

`OnlineLobbyState` and the room/message contracts live in `shared/`. Colyseus Schema synchronizes the public code, lifecycle, Player 1 and Player 2 connection/readiness booleans, connected count, and `canStart`. The client lobby renders only this synchronized state. Player slot identity is sent by the server after the client registers its assignment listener.

## Room codes and player slots

Codes are six characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`. They omit I, O, 0, and 1. `node:crypto` `randomBytes` supplies entropy; rejection sampling avoids modulo bias, and an in-memory set prevents duplicate codes among active rooms. Codes are validated in the shared client helper and again by server authorization. The set entry is removed in `onDispose`.

Colyseus 0.16 exposes `joinById` for joining an existing room by an identifier. The room replaces its freshly generated internal ID with the cryptographically random public code during `onCreate`, so the creator can share the code directly and the generated internal ID is not exposed. The room is also marked private. The creator's initial create-seat authorization is a one-use server flag; subsequent joins must submit the exact matching valid code. `maxClients = 2` and server-side slot checks reject additional players.

The first connected seat becomes Player 1 and the next becomes Player 2. If a player leaves before the lobby starts, their ready flag is cleared and the other player sees the disconnected slot. A later valid join can fill the open slot. No client chooses or assigns its slot.

## Lobby lifecycle and protocol

The states are `WAITING_FOR_PLAYER`, `BOTH_PLAYERS_CONNECTED`, `READY_TO_START`, `MATCH_STARTING`, and `CLOSED`. One connected player leaves the room in WAITING. Two connected players move it to BOTH. A player sends `lobby:ready` with exactly one boolean `ready` field; malformed payloads and ready changes after the handshake are rejected with a room error. The server changes only the sender's assigned ready flag.

When both connected players are ready, the server records `READY_TO_START`, broadcasts the same `match:ready` confirmation to both clients, then exposes `MATCH_STARTING` through the synchronized state. This is a lobby confirmation only. The canvas remains in READY and no local fighter, AI, combat, or match timer starts.

The room starts an idle timer while it has fewer than two players. A second join cancels that timer; a departure restarts it. When it expires, the server broadcasts a room-closed notice, disconnects the remaining player, and Colyseus disposes the room and releases its code. Empty rooms also use Colyseus auto-disposal. Unexpected disconnect updates membership; full match reconnection and state restoration are not implemented.

## Connection and deployment configuration

The browser reads `VITE_COLYSEUS_ENDPOINT` from the root environment. Vite development falls back to `ws://127.0.0.1:2567`; production builds have no localhost fallback and display a configuration error if the endpoint is absent. Configure a production `wss://` endpoint during the frontend build. The server reads `PORT`, `HOST`, and comma-separated `ALLOWED_ORIGINS`; it binds to `0.0.0.0` by default for Render. HTTP matchmaking CORS and WebSocket origins are checked against the same allowlist. No deployment was performed.

## Security checks

- The server creates the code and assigns both slots.
- Each room allows two clients and is private.
- Join authorization checks code shape and exact room-code equality.
- Readiness payloads must have exactly one boolean property and can update only the sender's slot.
- The server, not clients, determines `canStart`, lifecycle, and handshake timing.
- Duplicate readiness is harmless; readiness after MATCH_STARTING is rejected.
- No fighter state, health, combat, or result messages exist in this stage.

## Validation

Validation completed:

- `npm run test:unit`: PASS — 6 files, 31 tests. The two server tests cover cryptographic unique code behavior and a real Colyseus client integration with two clients: creation, code validation, P1/P2 assignment, state synchronization, malformed readiness rejection, ready/not-ready changes, third-player and unknown-code rejection, shared match-ready notification, departure, and idle cleanup.
- `npm run test:e2e`: PASS — all 27 browser tests, including two Stage 7 tests. Two independent browser contexts created and joined a real room, saw synchronized readiness, toggled ready state, and received the same match-ready signal. A third context was rejected; leave propagated to the remaining client. The test confirmed both canvases stayed in READY. Existing Single Player and Local Two Player coverage also passed.
- `npm run typecheck`: PASS — shared, client, and server workspaces.
- `npm run build`: PASS — shared, client, and server production builds. Vite reports the Phaser plus Colyseus client chunk is above its 500 kB warning threshold (about 1.65 MB); the build succeeds.
- `git diff --check`: PASS.
- No original artwork files changed.

## Known limitations

- Codes are six characters; security relies on their cryptographic unpredictability and secrecy, not accounts or access control beyond possession of the code.
- A waiting room expires after two minutes by default. The integration test uses a shorter server-configured timeout.
- Temporary network reconnection and restoration of a previous player slot are not supported.
- Match-ready stops at a synchronized lobby confirmation. Online match startup and authoritative gameplay are Stage 8.
- The lobby has basic responsive styling and no final menu, audio, or character selection.
- The npm install audit reported five dependency advisories (four moderate, one high). No force-upgrade or unrelated dependency remediation was applied in this stage.
