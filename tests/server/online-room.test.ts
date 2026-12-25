import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client, type Room } from '@colyseus/sdk';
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

  it('runs an authoritative match, rejects forged/stale inputs, and pauses safely for disconnects', async () => {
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
      await waitUntil(() => player1Handshake !== undefined && player2Handshake !== undefined && player1?.state.status === 'MATCH_STARTING' && player1?.state.matchPhase === 'COUNTDOWN');
      expect(player1Handshake).toEqual({ roomCode: code, status: 'MATCH_STARTING' });
      expect(player2Handshake).toEqual(player1Handshake);
      expect(player1.state.canStart).toBe(true);
      expect(player1.state.fighter1.characterId).toBe('spoontail');
      expect(player1.state.fighter2.characterId).toBe('kettleronin');
      expect(Math.abs(player1.state.fighter1.x - player2.state.fighter1.x)).toBeLessThan(12);
      expect(player1.state.timerSeconds).toBe(90);
      serverError = undefined;
      player1.send('player:input', { sequence: 1, horizontal: 1, jumpPressed: false, crouchHeld: false, blockHeld: false, attack: '' });
      await waitUntil(() => player1!.state.fighter1.x > 435, 5_000);
      expect(player2.state.fighter1.x).toBe(player1.state.fighter1.x);
      const healthBeforeForgery = player1.state.fighter1.health;
      player1.send('player:input', { sequence: 2, horizontal: 0, jumpPressed: false, crouchHeld: false, blockHeld: false, attack: '', health: 0, damage: 999, winner: 1 });
      await waitUntil(() => serverError?.code === 'INVALID_MESSAGE');
      expect(player1.state.fighter1.health).toBe(healthBeforeForgery);
      player1.send('player:input', { sequence: 1, horizontal: -1, jumpPressed: false, crouchHeld: false, blockHeld: false, attack: '' });
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(player1.state.fighter1.x).toBeGreaterThan(435);
      player1.send('lobby:ready', { ready: false });
      await waitUntil(() => serverError?.code === 'INVALID_STATE');
      expect(player1.state.status).toBe('MATCH_STARTING');

      const healthAtDisconnect = player1.state.fighter1.health;
      await player2.leave();
      await waitUntil(() => player1?.state.connectedPlayers === 1 && player1?.state.matchPhase === 'PLAYER_DISCONNECTED');
      const reconnectClient = new Client(endpoint);
      const reconnected = await reconnectClient.joinById<OnlineLobbyState>(code, { operation: 'join', roomCode: code }, OnlineLobbyState);
      player2 = reconnected;
      await waitUntil(() => player1?.state.connectedPlayers === 2 && player1?.state.matchPhase === 'FIGHTING');
      expect(player1.state.fighter1.health).toBe(healthAtDisconnect);
      expect(Math.abs(player1.state.fighter1.x - player2.state.fighter1.x)).toBeLessThan(12);
    } finally {
      if (player1) void player1.leave(false);
      if (player2) void player2.leave(false);
    }
  }, 15_000);

  it('synchronizes timeout and abandons a one-sided rematch when its opponent leaves', async () => {
    const timeoutServer = createGameServer({ port: 0, host: '127.0.0.1', allowedOrigins: ['http://127.0.0.1:5173'], simulationTickRate: 60, matchDurationSeconds: 1, countdownSeconds: 1 }, { gracefullyShutdown: false });
    let first: Room<OnlineLobbyState> | undefined;
    let second: Room<OnlineLobbyState> | undefined;
    try {
      await timeoutServer.gameServer.listen(0, '127.0.0.1');
      const address = timeoutServer.gameServer.transport.server?.address();
      if (!address || typeof address === 'string') throw new Error('Colyseus timeout test server did not bind a TCP port.');
      const localEndpoint = 'ws://127.0.0.1:' + address.port;
      first = await new Client(localEndpoint).create<OnlineLobbyState>(PRIVATE_ROOM_NAME, { operation: 'create' }, OnlineLobbyState);
      await waitUntil(() => first?.state.roomCode.length === 6);
      second = await new Client(localEndpoint).joinById<OnlineLobbyState>(first.state.roomCode, { operation: 'join', roomCode: first.state.roomCode }, OnlineLobbyState);
      let firstResult: unknown; let secondResult: unknown;
      first.onMessage('match:ready', () => {}); second.onMessage('match:ready', () => {});
      first.onMessage('match:rematch-status', () => {}); second.onMessage('match:rematch-status', () => {});
      first.onMessage('room:closed', () => {});
      first.onMessage('match:result', (message: unknown) => { firstResult = message; });
      second.onMessage('match:result', (message: unknown) => { secondResult = message; });
      first.send('lobby:ready', { ready: true }); second.send('lobby:ready', { ready: true });
      await waitUntil(() => first?.state.matchPhase === 'COUNTDOWN' && second?.state.matchPhase === 'COUNTDOWN');
      await waitUntil(() => first?.state.matchPhase === 'DRAW' && second?.state.matchPhase === 'DRAW' && firstResult !== undefined && secondResult !== undefined, 4_000);
      expect(first.state.result).toBe(second.state.result);
      expect(firstResult).toEqual(secondResult);
      expect(first.state.timerSeconds).toBe(0);
      expect(second.state.timerSeconds).toBe(0);
      first.send('match:rematch', { request: true });
      await waitUntil(() => first?.state.player1RematchRequested === true);
      await second.leave(); second = undefined;
      await waitUntil(() => first?.state.matchPhase === 'MATCH_ABANDONED');
      expect(first.state.result).toBe('MATCH_ABANDONED:0:DISCONNECT');
    } finally {
      await Promise.all([first?.leave(false), second?.leave(false)]);
      await timeoutServer.close();
    }
  }, 10_000);

  it('detects a KO on the server and publishes one consistent winner', async () => {
    const koServer = createGameServer({ port: 0, host: '127.0.0.1', allowedOrigins: ['http://127.0.0.1:5173'], simulationTickRate: 60, matchDurationSeconds: 90, countdownSeconds: 1 }, { gracefullyShutdown: false });
    let first: Room<OnlineLobbyState> | undefined;
    let second: Room<OnlineLobbyState> | undefined;
    try {
      await koServer.gameServer.listen(0, '127.0.0.1');
      const address = koServer.gameServer.transport.server?.address();
      if (!address || typeof address === 'string') throw new Error('Colyseus KO test server did not bind a TCP port.');
      const localEndpoint = 'ws://127.0.0.1:' + address.port;
      first = await new Client(localEndpoint).create<OnlineLobbyState>(PRIVATE_ROOM_NAME, { operation: 'create' }, OnlineLobbyState);
      await waitUntil(() => first?.state.roomCode.length === 6);
      second = await new Client(localEndpoint).joinById<OnlineLobbyState>(first.state.roomCode, { operation: 'join', roomCode: first.state.roomCode }, OnlineLobbyState);
      let firstResult: unknown; let secondResult: unknown;
      first.onMessage('match:ready', () => {}); second.onMessage('match:ready', () => {});
      first.onMessage('match:rematch-status', () => {}); second.onMessage('match:rematch-status', () => {});
      first.onMessage('match:rematch-starting', () => {}); second.onMessage('match:rematch-starting', () => {});
      first.onMessage('match:result', (message: unknown) => { firstResult = message; });
      second.onMessage('match:result', (message: unknown) => { secondResult = message; });
      first.send('lobby:ready', { ready: true }); second.send('lobby:ready', { ready: true });
      await waitUntil(() => first?.state.matchPhase === 'FIGHTING' && second?.state.matchPhase === 'FIGHTING', 3_000);

      let sequence = 0;
      const send = (horizontal: -1 | 0 | 1, attack: '' | 'special' = '') => first!.send('player:input', { sequence: ++sequence, horizontal, jumpPressed: false, crouchHeld: false, blockHeld: false, attack });
      const approach = async (): Promise<void> => {
        if (first!.state.fighter2.x - first!.state.fighter1.x <= 120) return;
        send(1);
        await waitUntil(() => first!.state.fighter2.x - first!.state.fighter1.x <= 120, 3_000);
        send(0);
      };
      await approach();
      for (let hit = 1; hit <= 5; hit += 1) {
        send(0, 'special');
        await waitUntil(() => first!.state.fighter2.health <= 100 - hit * 20, 3_000);
        if (hit < 5) { await new Promise((resolve) => setTimeout(resolve, 1_450)); await approach(); }
      }
      await waitUntil(() => first?.state.matchPhase === 'PLAYER_1_WON' && second?.state.matchPhase === 'PLAYER_1_WON' && firstResult !== undefined && secondResult !== undefined, 3_000);
      expect(first.state.fighter2.health).toBe(0);
      expect(firstResult).toEqual(secondResult);
      expect(firstResult).toMatchObject({ phase: 'PLAYER_1_WON', winner: 1, reason: 'KO' });
      first.send('match:rematch', { request: true });
      await waitUntil(() => first?.state.player1RematchRequested === true);
      expect(first.state.matchPhase).toBe('PLAYER_1_WON');
      first.send('match:rematch', { request: false });
      await waitUntil(() => first?.state.player1RematchRequested === false);
      first.send('match:rematch', { request: true });
      await waitUntil(() => first?.state.player1RematchRequested === true);
      second.send('match:rematch', { request: true });
      await waitUntil(() => first?.state.matchPhase === 'COUNTDOWN' && second?.state.matchPhase === 'COUNTDOWN', 2_000);
      expect(first.state.fighter1.health).toBe(100); expect(first.state.fighter2.health).toBe(100);
      expect(second.state.fighter1.health).toBe(100); expect(second.state.fighter2.health).toBe(100);
      expect(first.state.timerSeconds).toBe(90); expect(second.state.timerSeconds).toBe(90);
      expect(first.state.fighter1.x).toBe(435); expect(first.state.fighter2.x).toBe(870);
      expect(first.state.player1Connected && first.state.player2Connected).toBe(true);
    } finally {
      await Promise.all([first?.leave(false), second?.leave(false)]);
      await koServer.close();
    }
  }, 35_000);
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
