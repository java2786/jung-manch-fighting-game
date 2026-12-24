import { randomBytes } from 'node:crypto';
import { Room, ServerError, type Client } from '@colyseus/core';
import {
  OnlineLobbyState,
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LENGTH,
  isValidRoomCode,
  type MatchReadyMessage,
  type PlayerSlot,
  type ReadyMessage,
  type RoomAssignmentMessage,
  type RoomErrorMessage,
} from '@jung-manch/shared';

const CODE_BYTES = 16;
const DEFAULT_IDLE_TIMEOUT_MS = 2 * 60 * 1000;
const INVALID_AUTH_CODE = 4401;
const activeRoomCodes = new Set<string>();

type PlayerUserData = { slot: PlayerSlot };
type CreateOptions = { idleTimeoutMs?: number };
type JoinOptions = { operation?: 'create' | 'join'; roomCode?: unknown };

export function generateUniqueRoomCode(usedCodes: Set<string> = activeRoomCodes, randomSource: (size: number) => Buffer = randomBytes): string {
  const alphabet = ROOM_CODE_ALPHABET;
  const maxAcceptedByte = Math.floor(256 / alphabet.length) * alphabet.length;
  for (let attempt = 0; attempt < 32; attempt += 1) {
    let code = '';
    while (code.length < ROOM_CODE_LENGTH) {
      for (const byte of randomSource(CODE_BYTES)) {
        if (byte >= maxAcceptedByte) continue;
        code += alphabet[byte % alphabet.length];
        if (code.length === ROOM_CODE_LENGTH) break;
      }
    }
    if (!usedCodes.has(code)) {
      usedCodes.add(code);
      return code;
    }
  }
  throw new Error('Unable to generate a unique private room code');
}

export class PrivateDuelRoom extends Room<OnlineLobbyState, Record<string, never>, PlayerUserData> {
  public override maxClients = 2;
  public override autoDispose = true;
  private idleTimeout: { clear: () => void } | undefined;
  private roomCode = '';
  private matchReadySent = false;
  private creatorAuthAvailable = true;
  private idleTimeoutMs = DEFAULT_IDLE_TIMEOUT_MS;

  public override async onCreate(options: CreateOptions = {}): Promise<void> {
    this.idleTimeoutMs = this.validIdleTimeout(options.idleTimeoutMs);
    this.roomCode = generateUniqueRoomCode();
    // Colyseus routes joinById through this public code; the generated internal id is never exposed.
    this.roomId = this.roomCode;
    this.setState(new OnlineLobbyState());
    this.state.roomCode = this.roomCode;
    await this.setPrivate(true);
    this.scheduleIdleCleanup();

    this.onMessage('lobby:ready', (client, payload: unknown) => this.handleReady(client, payload));
    this.onMessage('lobby:identify', (client, payload: unknown) => {
      if (payload === null || typeof payload !== 'object' || Array.isArray(payload) || Object.keys(payload).length !== 0) {
        this.rejectMessage(client, 'INVALID_MESSAGE', 'Lobby identity request must be an empty object.');
        return;
      }
      const slot = client.userData?.slot;
      if (!slot) {
        this.rejectMessage(client, 'INVALID_STATE', 'Player assignment is unavailable.');
        return;
      }
      client.send('lobby:assignment', { slot } satisfies RoomAssignmentMessage);
    });
  }

  public override onAuth(_client: Client<PlayerUserData>, options: JoinOptions): boolean {
    if (options === null || typeof options !== 'object' || Array.isArray(options)) {
      throw new ServerError(INVALID_AUTH_CODE, 'Room join options are malformed.');
    }
    if (options.operation === 'create' && this.creatorAuthAvailable && this.state.connectedPlayers === 0) {
      this.creatorAuthAvailable = false;
      return true;
    }
    if (options.operation === 'join' && isValidRoomCode(options.roomCode) && options.roomCode === this.roomCode) return true;
    throw new ServerError(INVALID_AUTH_CODE, 'Invalid room code or room join request.');
  }

  public override onJoin(client: Client<PlayerUserData>, _options: JoinOptions): void {
    if (this.state.status === 'MATCH_STARTING') {
      throw new ServerError(INVALID_AUTH_CODE, 'This lobby has already started its ready handshake.');
    }
    const slot = this.assignSlot();
    if (!slot) throw new ServerError(INVALID_AUTH_CODE, 'This private room is full.');
    client.userData = { slot };
    this.setConnected(slot, true);
    this.setReady(slot, false);
    if (this.state.connectedPlayers === 2) this.clearIdleCleanup();
    this.refreshLobbyStatus();
  }

  public override onLeave(client: Client<PlayerUserData>, _consented: boolean): void {
    const slot = client.userData?.slot;
    if (!slot) return;
    this.setConnected(slot, false);
    this.setReady(slot, false);
    this.matchReadySent = false;
    this.refreshLobbyStatus();
    if (this.state.connectedPlayers < 2) this.scheduleIdleCleanup();
  }

  public override onDispose(): void {
    this.clearIdleCleanup();
    activeRoomCodes.delete(this.roomCode);
  }

  private handleReady(client: Client<PlayerUserData>, payload: unknown): void {
    const slot = client.userData?.slot;
    if (!slot) {
      this.rejectMessage(client, 'INVALID_STATE', 'Player assignment is unavailable.');
      return;
    }
    if (!this.isReadyMessage(payload)) {
      this.rejectMessage(client, 'INVALID_MESSAGE', 'Ready message must contain a boolean ready value.');
      return;
    }
    if (this.state.status === 'MATCH_STARTING' || this.state.status === 'CLOSED') {
      this.rejectMessage(client, 'INVALID_STATE', 'Readiness cannot change after the lobby starts.');
      return;
    }
    this.setReady(slot, payload.ready);
    this.refreshLobbyStatus();
  }

  private refreshLobbyStatus(): void {
    this.state.connectedPlayers = Number(this.state.player1Connected) + Number(this.state.player2Connected);
    this.state.canStart = this.state.connectedPlayers === 2 && this.state.player1Ready && this.state.player2Ready;
    if (this.state.connectedPlayers < 2) {
      this.state.status = 'WAITING_FOR_PLAYER';
      this.state.canStart = false;
      return;
    }
    if (!this.state.canStart) {
      this.state.status = 'BOTH_PLAYERS_CONNECTED';
      this.matchReadySent = false;
      return;
    }
    if (this.matchReadySent) return;
    this.state.status = 'READY_TO_START';
    this.matchReadySent = true;
    const message: MatchReadyMessage = { roomCode: this.roomCode, status: 'MATCH_STARTING' };
    this.broadcast('match:ready', message);
    this.state.status = 'MATCH_STARTING';
  }

  private assignSlot(): PlayerSlot | null {
    if (!this.state.player1Connected) return 1;
    if (!this.state.player2Connected) return 2;
    return null;
  }

  private setConnected(slot: PlayerSlot, connected: boolean): void {
    if (slot === 1) this.state.player1Connected = connected;
    else this.state.player2Connected = connected;
    this.state.connectedPlayers = Number(this.state.player1Connected) + Number(this.state.player2Connected);
  }

  private setReady(slot: PlayerSlot, ready: boolean): void {
    if (slot === 1) this.state.player1Ready = ready;
    else this.state.player2Ready = ready;
  }

  private rejectMessage(client: Client<PlayerUserData>, code: RoomErrorMessage['code'], message: string): void {
    client.send('room:error', { code, message } satisfies RoomErrorMessage);
  }

  private isReadyMessage(value: unknown): value is ReadyMessage {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
    const keys = Object.keys(value);
    return keys.length === 1 && keys[0] === 'ready' && typeof (value as { ready?: unknown }).ready === 'boolean';
  }

  private scheduleIdleCleanup(): void {
    this.clearIdleCleanup();
    if (this.state.connectedPlayers >= 2 || this.idleTimeoutMs <= 0) return;
    this.idleTimeout = this.clock.setTimeout(() => {
      this.state.status = 'CLOSED';
      this.broadcast('room:closed', { message: 'This waiting room expired.' });
      void this.disconnect();
    }, this.idleTimeoutMs);
  }

  private clearIdleCleanup(): void {
    this.idleTimeout?.clear();
    this.idleTimeout = undefined;
  }

  private validIdleTimeout(value: unknown): number {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : DEFAULT_IDLE_TIMEOUT_MS;
  }
}
