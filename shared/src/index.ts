import { Schema, defineTypes } from '@colyseus/schema';

export const FOUNDATION_STAGE = 'Stage 1' as const;

export type HealthResponse = {
  status: 'ok';
  service: 'jung-manch-server';
  stage: typeof FOUNDATION_STAGE;
};

export const PRIVATE_ROOM_NAME = 'private-duel' as const;
export const ROOM_CODE_LENGTH = 6;
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;
export type RoomLifecycle = 'WAITING_FOR_PLAYER' | 'BOTH_PLAYERS_CONNECTED' | 'READY_TO_START' | 'MATCH_STARTING' | 'CLOSED';
export type PlayerSlot = 1 | 2;
export type OnlineMatchPhase = 'LOBBY' | 'COUNTDOWN' | 'FIGHTING' | 'PLAYER_1_WON' | 'PLAYER_2_WON' | 'DRAW' | 'PLAYER_DISCONNECTED' | 'MATCH_ABANDONED';
export type OnlineInput = { sequence: number; horizontal: -1 | 0 | 1; jumpPressed: boolean; crouchHeld: boolean; blockHeld: boolean; attack: '' | 'light-punch' | 'heavy-punch' | 'light-kick' | 'heavy-kick' | 'special' };
export type OnlinePlayerIdentity = { slot: PlayerSlot; sessionId: string };
export type OnlineMatchResult = { phase: 'PLAYER_1_WON' | 'PLAYER_2_WON' | 'DRAW' | 'MATCH_ABANDONED'; winner: PlayerSlot | 0; reason: 'KO' | 'TIMEOUT' | 'DISCONNECT' };

export class OnlineFighterState extends Schema {
  public declare characterId: string; public declare x: number; public declare y: number; public declare velocityY: number;
  public declare grounded: boolean; public declare facing: string; public declare movementState: string;
  public declare combatState: string; public declare attack: string; public declare attackPhase: string; public declare health: number;
  public constructor() { super(); this.characterId = ''; this.x = 0; this.y = 0; this.velocityY = 0; this.grounded = true; this.facing = 'right'; this.movementState = 'idle'; this.combatState = 'idle'; this.attack = ''; this.attackPhase = ''; this.health = 100; }
}
defineTypes(OnlineFighterState, { characterId: 'string', x: 'number', y: 'number', velocityY: 'number', grounded: 'boolean', facing: 'string', movementState: 'string', combatState: 'string', attack: 'string', attackPhase: 'string', health: 'number' });

export function isValidRoomCode(value: unknown): value is string {
  return typeof value === 'string' && ROOM_CODE_PATTERN.test(value);
}

export class OnlineLobbyState extends Schema {
  public declare roomCode: string;
  public declare status: RoomLifecycle;
  public declare player1Connected: boolean;
  public declare player2Connected: boolean;
  public declare player1Ready: boolean;
  public declare player2Ready: boolean;
  public declare connectedPlayers: number;
  public declare canStart: boolean;
  public declare matchPhase: OnlineMatchPhase;
  public declare timerSeconds: number;
  public declare countdownSeconds: number;
  public declare result: string;
  public declare player1RematchRequested: boolean;
  public declare player2RematchRequested: boolean;
  public declare fighter1: OnlineFighterState;
  public declare fighter2: OnlineFighterState;

  public constructor() {
    super();
    this.roomCode = '';
    this.status = 'WAITING_FOR_PLAYER';
    this.player1Connected = false;
    this.player2Connected = false;
    this.player1Ready = false;
    this.player2Ready = false;
    this.connectedPlayers = 0;
    this.canStart = false;
    this.matchPhase = 'LOBBY'; this.timerSeconds = 90; this.countdownSeconds = 0; this.result = '';
    this.player1RematchRequested = false; this.player2RematchRequested = false;
    this.fighter1 = new OnlineFighterState(); this.fighter2 = new OnlineFighterState();
  }
}

defineTypes(OnlineLobbyState, {
  roomCode: 'string',
  status: 'string',
  player1Connected: 'boolean',
  player2Connected: 'boolean',
  player1Ready: 'boolean',
  player2Ready: 'boolean',
  connectedPlayers: 'number',
  canStart: 'boolean', matchPhase: 'string', timerSeconds: 'number', countdownSeconds: 'number', result: 'string',
  player1RematchRequested: 'boolean', player2RematchRequested: 'boolean',
  fighter1: OnlineFighterState, fighter2: OnlineFighterState
});

export type ReadyMessage = { ready: boolean };
export type RoomAssignmentMessage = { slot: PlayerSlot };
export type RoomErrorMessage = { code: 'INVALID_MESSAGE' | 'INVALID_STATE'; message: string };
export type MatchReadyMessage = { roomCode: string; status: 'MATCH_STARTING' };

export { FighterModel, DEFAULT_MOVEMENT_CONFIG } from './game/fighter/FighterModel.js';
export type { FighterSnapshot, MovementConfig, MovementInput, FighterState, MovementState, FacingDirection } from './game/fighter/FighterModel.js';
export { ATTACKS, MAX_HEALTH, BLOCK_DAMAGE_MULTIPLIER, HURTBOX, createAttackHitbox, createHurtbox, rectanglesOverlap } from './game/combat/AttackDefinitions.js';
export type { AttackDefinition, AttackId, Rectangle } from './game/combat/AttackDefinitions.js';
export { Combatant } from './game/combat/Combatant.js';
export type { AttackPhase } from './game/combat/Combatant.js';
export { CombatEngine } from './game/combat/CombatEngine.js';
export type { HitEvent } from './game/combat/CombatEngine.js';
