import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client, type Room } from 'colyseus.js';
import { OnlineLobbyState, PRIVATE_ROOM_NAME, isValidRoomCode } from '@jung-manch/shared';
import { createGameServer, type RunningGameServer } from '../../server/src/gameServer';
import { generateUniqueRoomCode } from '../../server/src/rooms/PrivateDuelRoom';

describe('private online lobby rooms', () => {
  let running: RunningGameServer;
  let endpoint = '';

  beforeAll(async () => {
    running = createGameServer({ port: 0, host: '127.0.0.1', allowedOrigins: ['http://127.0.0.1:5173'], roomIdleTimeoutMs: 800 }, { gracefullyShutdown: false });
    await running.gameServer.listen(0, '127.0.0.1');
    const address = running.gameServer.transport.server?.address();
    if (!address || typeof address === 'string') throw new Error('Colyseus server did not bind a TCP port.');
    endpoint = `ws://127.0.0.1:${address.port}`;
  }, 10_000);

  afterAll(async () => { await running?.close(); });

  it('generates unique six-character codes and rejects confusing or malformed codes', () => {
    const used = new Set<string>();
    const first = generateUniqueRoomCode(used, (size) => Buffer.alloc(size, 0));
    let call = 0;
    const second = generateUniqueRoomCode(used, (size) => Buffer.alloc(size, ++call));
    expect(first).toBe('AAAAAA');
    expect(second).toBe('BBBBBB');
    expect(isValidRoomCode(first)).toBe(true);
    expect(isValidRoomCode('ABCI23')).toBe(false);
    expect(isValidRoomCode('ABC012')).toBe(false);
    expect(isValidRoomCode('abc234')).toBe(false);
    expect(isValidRoomCode('ABC23')).toBe(false);
  });

  it('creates, joins, synchronizes, validates readiness, rejects a third player, and cleans up an abandoned room', async () => {
    const player1Client = new Client(endpoint);
    const player2Client = new Client(endpoint);
    const thirdClient = new Client(endpoint);
    let player1: Room<OnlineLobbyState> | undefined;
    let player2: Room<OnlineLobbyState> | undefined;

    try {
      player1 = await player1Client.create<OnlineLobbyState>(PRIVATE_ROOM_NAME, { operation: 'create' }, OnlineLobbyState);
      await waitUntil(() => player1?.state.connectedPlayers === 1);
      const code = player1.state.roomCode;
      expect(isValidRoomCode(code)).toBe(true);
      expect(player1.state).toMatchObject({ status: 'WAITING_FOR_PLAYER', player1Connected: true, player2Connected: false, connectedPlayers: 1, canStart: false });

      player2 = await player2Client.joinById<OnlineLobbyState>(code, { operation: 'join', roomCode: code }, OnlineLobbyState);
      await waitUntil(() => player1?.state.connectedPlayers === 2 && player2?.state.connectedPlayers === 2);
      let player1Slot: number | undefined;
      let player2Slot: number | undefined;
      player1.onMessage<{ slot: number }>('lobby:assignment', (message) => { player1Slot = message.slot; });
      player2.onMessage<{ slot: number }>('lobby:assignment', (message) => { player2Slot = message.slot; });
      player1.send('lobby:identify', {});
      player2.send('lobby:identify', {});
      await waitUntil(() => player1Slot !== undefined && player2Slot !== undefined);
      expect(player1Slot).toBe(1);
      expect(player2Slot).toBe(2);
      expect(player1.state.roomCode).toBe(player2.state.roomCode);
      expect(player1.state.status).toBe('BOTH_PLAYERS_CONNECTED');
      expect(player1.state.player1Connected && player1.state.player2Connected).toBe(true);
      expect(player2.state.player1Connected && player2.state.player2Connected).toBe(true);

      await expect(thirdClient.joinById<OnlineLobbyState>(code, { operation: 'join', roomCode: code }, OnlineLobbyState)).rejects.toThrow();
      await expect(thirdClient.joinById<OnlineLobbyState>('ZZZZZZ', { operation: 'join', roomCode: 'ZZZZZZ' }, OnlineLobbyState)).rejects.toThrow();

      let serverError: RoomError | undefined;
      player1.onMessage<RoomError>('room:error', (message) => { serverError = message; });
      player1.send('lobby:ready', { ready: 'true' });
      await waitUntil(() => serverError !== undefined);
      expect(serverError?.code).toBe('INVALID_MESSAGE');
      expect(player1.state.player1Ready).toBe(false);

      let player1Handshake: MatchReady | undefined;
      let player2Handshake: MatchReady | undefined;
      player1.onMessage<MatchReady>('match:ready', (message) => { player1Handshake = message; });
      player2.onMessage<MatchReady>('match:ready', (message) => { player2Handshake = message; });
      player1.send('lobby:ready', { ready: true });
      await waitUntil(() => player1?.state.player1Ready === true);
      expect(player1.state.player2Ready).toBe(false);
      expect(player1.state.status).toBe('BOTH_PLAYERS_CONNECTED');
      player1.send('lobby:ready', { ready: false });
      await waitUntil(() => player1?.state.player1Ready === false);
      player1.send('lobby:ready', { ready: true });
      await waitUntil(() => player1?.state.player1Ready === true);
      player2.send('lobby:ready', { ready: true });
      await waitUntil(() => player1Handshake !== undefined && player2Handshake !== undefined && player1?.state.status === 'MATCH_STARTING');
      expect(player1Handshake).toEqual({ roomCode: code, status: 'MATCH_STARTING' });
      expect(player2Handshake).toEqual(player1Handshake);
      expect(player1.state.canStart).toBe(true);
      player1.send('lobby:ready', { ready: false });
      await waitUntil(() => serverError?.code === 'INVALID_STATE');
      expect(player1.state.status).toBe('MATCH_STARTING');

      await player2.leave();
      await waitUntil(() => player1?.state.connectedPlayers === 1 && player1?.state.status === 'WAITING_FOR_PLAYER');
      let abandonedRoomClosed = false;
      player1.onMessage<{ message?: string }>('room:closed', () => { abandonedRoomClosed = true; });
      player1.onLeave(() => { abandonedRoomClosed = true; });
      await waitUntil(() => abandonedRoomClosed, 2_000);
      await expect(new Client(endpoint).joinById<OnlineLobbyState>(code, { operation: 'join', roomCode: code }, OnlineLobbyState)).rejects.toThrow();
    } finally {
      if (player1) void player1.leave(false);
      if (player2) void player2.leave(false);
    }
  }, 15_000);
});

type RoomError = { code: 'INVALID_MESSAGE' | 'INVALID_STATE'; message: string };
type MatchReady = { roomCode: string; status: 'MATCH_STARTING' };

async function waitUntil(predicate: () => boolean | undefined, timeoutMs = 3000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!predicate()) {
    if (Date.now() >= deadline) throw new Error('Timed out waiting for Colyseus room state.');
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}
