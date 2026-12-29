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
  type OnlineInput,
  type OnlineMatchPhase,
  FighterModel, Combatant, CombatEngine, ATTACKS,
  type AttackId,
} from '@jung-manch/shared';

const CODE_BYTES = 16;
const DEFAULT_IDLE_TIMEOUT_MS = 2 * 60 * 1000;
const DEFAULT_TICK_RATE = 60;
const DEFAULT_MATCH_DURATION_SECONDS = 90;
const DEFAULT_COUNTDOWN_SECONDS = 3;
const INVALID_AUTH_CODE = 4401;
const activeRoomCodes = new Set<string>();

type PlayerUserData = { slot: PlayerSlot };
type CreateOptions = { idleTimeoutMs?: number; simulationTickRate?: number; matchDurationSeconds?: number; countdownSeconds?: number };
type JoinOptions = { operation?: 'create' | 'join'; roomCode?: unknown };
type InputState = { horizontal: -1 | 0 | 1; crouchHeld: boolean; blockHeld: boolean; jump: boolean; attack: AttackId | null; sequence: number; rateWindow: number; rateCount: number };
const DISCONNECT_GRACE_MS = 10_000;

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

type DuelRoomOptions = {
  state: OnlineLobbyState;
  metadata: Record<string, never>;
  client: Client & { userData?: PlayerUserData };
};

export class PrivateDuelRoom extends Room<DuelRoomOptions> {
  public override maxClients = 2;
  public override autoDispose = true;
  private idleTimeout: { clear: () => void } | undefined;
  private roomCode = '';
  private matchReadySent = false;
  private creatorAuthAvailable = true;
  private idleTimeoutMs = DEFAULT_IDLE_TIMEOUT_MS;
  private simulationTickRate = DEFAULT_TICK_RATE;
  private matchDurationSeconds = DEFAULT_MATCH_DURATION_SECONDS;
  private countdownSeconds = DEFAULT_COUNTDOWN_SECONDS;
  private fighters: [Combatant, Combatant] | null = null;
  private readonly combatEngine = new CombatEngine();
  private combatInputs: [InputState, InputState] = [this.emptyInput(), this.emptyInput()];
  private accumulator = 0;
  private countdown = 3;
  private timer = 90;
  private disconnectTimeout: { clear: () => void } | undefined;
  private resumePhase: OnlineMatchPhase = 'FIGHTING';

  public override async onCreate(options: CreateOptions = {}): Promise<void> {
    this.idleTimeoutMs = this.validIdleTimeout(options.idleTimeoutMs);
    this.simulationTickRate = this.validRange(options.simulationTickRate, 20, 120, DEFAULT_TICK_RATE);
    this.matchDurationSeconds = this.validRange(options.matchDurationSeconds, 1, 300, DEFAULT_MATCH_DURATION_SECONDS);
    this.countdownSeconds = this.validRange(options.countdownSeconds, 1, 10, DEFAULT_COUNTDOWN_SECONDS);
    this.roomCode = generateUniqueRoomCode();
    // Colyseus routes joinById through this public code; the generated internal id is never exposed.
    this.roomId = this.roomCode;
    this.setState(new OnlineLobbyState());
    this.state.roomCode = this.roomCode;
    await this.setPrivate(true);
    this.scheduleIdleCleanup();

    this.onMessage('lobby:ready', (client, payload: unknown) => this.handleReady(client, payload));
    this.onMessage('player:input', (client, payload: unknown) => this.handleInput(client, payload));
    this.onMessage('match:rematch', (client, payload: unknown) => this.handleRematch(client, payload));
    this.onMessage('net:ping', (client, payload: unknown) => {
      if (payload && typeof payload === 'object' && !Array.isArray(payload) && typeof (payload as { sentAt?: unknown }).sentAt === 'number') client.send('net:pong', { sentAt: (payload as { sentAt: number }).sentAt });
    });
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

  public override onAuth(_client: Client & { userData?: PlayerUserData }, options: JoinOptions): boolean {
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

  public override onJoin(client: Client & { userData?: PlayerUserData }, _options: JoinOptions): void {
    if (this.state.status === 'MATCH_STARTING' && this.state.matchPhase !== 'PLAYER_DISCONNECTED') {
      throw new ServerError(INVALID_AUTH_CODE, 'This lobby has already started its ready handshake.');
    }
    const slot = this.assignSlot();
    if (!slot) throw new ServerError(INVALID_AUTH_CODE, 'This private room is full.');
    client.userData = { slot };
    if (this.state.matchPhase === 'PLAYER_DISCONNECTED' && this.fighters) {
      this.disconnectTimeout?.clear(); this.disconnectTimeout = undefined;
      this.state.matchPhase = this.resumePhase;
      this.combatInputs[slot - 1] = this.emptyInput();
    }
    this.setConnected(slot, true);
    if (!this.fighters) this.setReady(slot, false);
    if (this.state.connectedPlayers === 2) this.clearIdleCleanup();
    this.refreshLobbyStatus();
  }

  public override onLeave(client: Client & { userData?: PlayerUserData }, _code?: number): void {
    const slot = client.userData?.slot;
    if (!slot) return;
    this.setConnected(slot, false);
    if (this.state.matchPhase === 'COUNTDOWN' || this.state.matchPhase === 'FIGHTING') {
      this.resumePhase = this.state.matchPhase;
      this.state.matchPhase = 'PLAYER_DISCONNECTED';
      this.combatInputs[slot - 1] = this.emptyInput();
      this.disconnectTimeout?.clear();
      this.disconnectTimeout = this.clock.setTimeout(() => {
        this.finish('MATCH_ABANDONED', 0, 'DISCONNECT');
        void this.disconnect();
      }, DISCONNECT_GRACE_MS);
      return;
    }
    if (this.isTerminalResult() && (this.state.player1RematchRequested || this.state.player2RematchRequested)) {
      this.state.player1RematchRequested = false; this.state.player2RematchRequested = false;
      this.state.matchPhase = 'MATCH_ABANDONED'; this.state.result = 'MATCH_ABANDONED:0:DISCONNECT';
      this.state.status = 'CLOSED'; this.broadcast('match:result', { phase: 'MATCH_ABANDONED', winner: 0, reason: 'DISCONNECT' });
      this.broadcast('room:closed', { message: 'The opponent left before the rematch was agreed.' });
      return;
    }
    this.setReady(slot, false);
    this.matchReadySent = false;
    this.refreshLobbyStatus();
    if (this.state.connectedPlayers < 2) this.scheduleIdleCleanup();
  }

  public override onDispose(): void {
    this.clearIdleCleanup();
    this.disconnectTimeout?.clear();
    activeRoomCodes.delete(this.roomCode);
  }

  private handleReady(client: Client & { userData?: PlayerUserData }, payload: unknown): void {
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
    this.startMatch();
  }

  private startMatch(): void {
    if (!this.state.canStart || this.state.matchPhase !== 'LOBBY' || this.state.connectedPlayers !== 2) return;
    const movement = { minX: 96, maxX: 1184, groundY: 590, moveSpeed: 320, jumpVelocity: -760, gravity: 1900 };
    const one = new Combatant(new FighterModel('spoontail', 'SpoonTail', 435, movement));
    const two = new Combatant(new FighterModel('kettleronin', 'KettleRonin', 870, movement));
    one.fighter.faceToward(two.fighter.x); two.fighter.faceToward(one.fighter.x);
    this.fighters = [one, two]; this.combatInputs = [this.emptyInput(), this.emptyInput()]; this.timer = this.matchDurationSeconds; this.countdown = this.countdownSeconds;
    this.state.matchPhase = 'COUNTDOWN'; this.state.countdownSeconds = this.countdownSeconds; this.state.timerSeconds = this.matchDurationSeconds;
    this.publishFighters();
    this.setSimulationInterval((dt: number) => this.simulate(dt), 1000 / this.simulationTickRate);
  }

  private simulate(deltaMs: number): void {
    if (!this.fighters || (this.state.matchPhase !== 'COUNTDOWN' && this.state.matchPhase !== 'FIGHTING')) return;
    this.accumulator += Math.min(Math.max(deltaMs / 1000, 0), 0.25);
    const step = 1 / this.simulationTickRate;
    while (this.accumulator >= step) {
      this.accumulator -= step;
      if (this.state.matchPhase === 'COUNTDOWN') {
        this.countdown -= step; this.state.countdownSeconds = Math.max(0, this.countdown);
        if (this.countdown <= 0) { this.state.matchPhase = 'FIGHTING'; this.state.countdownSeconds = 0; this.combatInputs[0].attack = null; this.combatInputs[0].jump = false; this.combatInputs[1].attack = null; this.combatInputs[1].jump = false; }
        this.publishFighters(); continue;
      }
      const [one, two] = this.fighters;
      one.fighter.faceToward(two.fighter.x); two.fighter.faceToward(one.fighter.x);
      for (let i = 0; i < 2; i += 1) {
        const input = this.combatInputs[i]!; const fighter = this.fighters[i]!;
        fighter.setBlocking(input.blockHeld);
        if (input.attack) fighter.startAttack(input.attack);
        fighter.fighter.update({ horizontal: input.horizontal, jumpPressed: input.jump, crouchHeld: input.crouchHeld }, step);
        input.jump = false; input.attack = null;
      }
      this.enforceSeparation(one, two);
      this.combatEngine.updatePair(one, two, step);
      this.timer = Math.max(0, this.timer - step); this.state.timerSeconds = this.timer;
      if (one.health <= 0) this.finish(two.health <= 0 ? 'DRAW' : 'PLAYER_2_WON', two.health <= 0 ? 0 : 2, 'KO');
      else if (two.health <= 0) this.finish('PLAYER_1_WON', 1, 'KO');
      else if (this.timer <= 0) this.finish(one.health === two.health ? 'DRAW' : one.health > two.health ? 'PLAYER_1_WON' : 'PLAYER_2_WON', one.health === two.health ? 0 : one.health > two.health ? 1 : 2, 'TIMEOUT');
      this.publishFighters();
      if (this.state.matchPhase !== 'FIGHTING') break;
    }
  }

  private handleInput(client: Client & { userData?: PlayerUserData }, payload: unknown): void {
    if (this.state.matchPhase !== 'COUNTDOWN' && this.state.matchPhase !== 'FIGHTING') return;
    const slot = client.userData?.slot;
    if (!slot || !this.isInput(payload)) { this.rejectMessage(client, 'INVALID_MESSAGE', 'Invalid gameplay input.'); return; }
    const input = this.combatInputs[slot - 1]!; const now = Date.now();
    if (payload.sequence <= input.sequence) return;
    if (now - input.rateWindow >= 1000) { input.rateWindow = now; input.rateCount = 0; }
    if (++input.rateCount > 60) return;
    input.sequence = payload.sequence; input.horizontal = payload.horizontal; input.crouchHeld = payload.crouchHeld; input.blockHeld = payload.blockHeld;
    input.jump = payload.jumpPressed; input.attack = payload.attack || null;
  }

  private handleRematch(client: Client & { userData?: PlayerUserData }, payload: unknown): void {
    const slot = client.userData?.slot;
    if (!slot) { this.rejectMessage(client, 'INVALID_STATE', 'Player assignment is unavailable.'); return; }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload) || Object.keys(payload).length !== 1 || typeof (payload as { request?: unknown }).request !== 'boolean') {
      this.rejectMessage(client, 'INVALID_MESSAGE', 'Rematch request must contain one boolean request value.'); return;
    }
    if (!this.isTerminalResult() || this.state.player1Connected !== true || this.state.player2Connected !== true || !this.fighters) {
      this.rejectMessage(client, 'INVALID_STATE', 'A rematch is available only when both players are connected after a finished match.'); return;
    }
    const request = (payload as { request: boolean }).request;
    if (slot === 1) this.state.player1RematchRequested = request;
    else this.state.player2RematchRequested = request;
    this.broadcast('match:rematch-status', { player1: this.state.player1RematchRequested, player2: this.state.player2RematchRequested });
    if (this.state.player1RematchRequested && this.state.player2RematchRequested) this.resetForRematch();
  }

  private resetForRematch(): void {
    if (!this.fighters || !this.isTerminalResult() || !this.state.player1Connected || !this.state.player2Connected) return;
    this.fighters[0].reset(435, 'right'); this.fighters[1].reset(870, 'left');
    this.combatInputs = [this.emptyInput(), this.emptyInput()]; this.accumulator = 0;
    this.timer = this.matchDurationSeconds; this.countdown = this.countdownSeconds;
    this.state.result = ''; this.state.player1RematchRequested = false; this.state.player2RematchRequested = false;
    this.state.timerSeconds = this.matchDurationSeconds; this.state.countdownSeconds = this.countdownSeconds;
    this.state.matchPhase = 'COUNTDOWN';
    this.publishFighters();
    this.broadcast('match:rematch-starting', { countdownSeconds: this.countdownSeconds });
  }

  private isTerminalResult(): boolean {
    return this.state.matchPhase === 'PLAYER_1_WON' || this.state.matchPhase === 'PLAYER_2_WON' || this.state.matchPhase === 'DRAW';
  }

  private isInput(value: unknown): value is OnlineInput {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const v = value as Record<string, unknown>;
    const keys = Object.keys(v).sort().join(',');
    return keys === 'attack,blockHeld,crouchHeld,horizontal,jumpPressed,sequence' && Number.isSafeInteger(v.sequence) && (v.sequence as number) > 0 && [-1, 0, 1].includes(v.horizontal as number) && typeof v.jumpPressed === 'boolean' && typeof v.crouchHeld === 'boolean' && typeof v.blockHeld === 'boolean' && (v.attack === '' || Object.hasOwn(ATTACKS, v.attack as string));
  }

  private enforceSeparation(one: Combatant, two: Combatant): void {
    if (one.fighter.x + 94 > two.fighter.x) { one.fighter.setPosition(two.fighter.x - 94, one.fighter.y); if (one.fighter.x + 94 > two.fighter.x) two.fighter.setPosition(one.fighter.x + 94, two.fighter.y); }
  }

  private publishFighters(): void {
    if (!this.fighters) return;
    for (const [i, fighter] of this.fighters.entries()) {
      const dest = i === 0 ? this.state.fighter1 : this.state.fighter2;
      dest.characterId = fighter.fighter.characterId; dest.x = fighter.fighter.x; dest.y = fighter.fighter.y; dest.velocityY = fighter.fighter.velocityY;
      dest.grounded = fighter.fighter.grounded; dest.facing = fighter.fighter.facing; dest.movementState = fighter.fighter.state;
      dest.combatState = fighter.state; dest.attack = fighter.currentAttack ?? ''; dest.attackPhase = fighter.attackPhase ?? ''; dest.health = fighter.health;
      dest.specialCooldownSeconds = fighter.cooldownRemaining('special');
      dest.projectileActive = fighter.projectile !== null;
      dest.projectileX = fighter.projectile?.x ?? 0;
      dest.projectileY = fighter.projectile?.y ?? 0;
      dest.projectileDirection = fighter.projectile?.direction ?? fighter.fighter.facing;
    }
  }

  private finish(phase: 'PLAYER_1_WON' | 'PLAYER_2_WON' | 'DRAW' | 'MATCH_ABANDONED', winner: 0 | PlayerSlot, reason: 'KO' | 'TIMEOUT' | 'DISCONNECT'): void {
    if (['PLAYER_1_WON', 'PLAYER_2_WON', 'DRAW', 'MATCH_ABANDONED'].includes(this.state.matchPhase)) return;
    this.state.matchPhase = phase; this.state.result = `${phase}:${winner}:${reason}`;
    if (this.fighters) this.combatEngine.clearProjectiles(...this.fighters);
    this.publishFighters();
    this.broadcast('match:result', { phase, winner, reason });
  }

  private emptyInput(): InputState { return { horizontal: 0, crouchHeld: false, blockHeld: false, jump: false, attack: null, sequence: 0, rateWindow: 0, rateCount: 0 }; }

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

  private rejectMessage(client: Client & { userData?: PlayerUserData }, code: RoomErrorMessage['code'], message: string): void {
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

  private validRange(value: unknown, minimum: number, maximum: number, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) && value >= minimum && value <= maximum ? value : fallback;
  }
}
