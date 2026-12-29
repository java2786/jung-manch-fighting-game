import { schema, t, type SchemaType } from '@colyseus/schema';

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

export const OnlineFighterState = schema({
  characterId: t.string().default(''),
  x: t.number().default(0),
  y: t.number().default(0),
  velocityY: t.number().default(0),
  grounded: t.boolean().default(true),
  facing: t.string().default('right'),
  movementState: t.string().default('idle'),
  combatState: t.string().default('idle'),
  attack: t.string().default(''),
  attackPhase: t.string().default(''),
  health: t.number().default(100),
  specialCooldownSeconds: t.number().default(0),
  projectileActive: t.boolean().default(false),
  projectileX: t.number().default(0),
  projectileY: t.number().default(0),
  projectileDirection: t.string().default('right')
}, 'OnlineFighterState');
export type OnlineFighterState = SchemaType<typeof OnlineFighterState>;

export function isValidRoomCode(value: unknown): value is string {
  return typeof value === 'string' && ROOM_CODE_PATTERN.test(value);
}

export const OnlineLobbyState = schema({
  roomCode: t.string().default(''),
  status: t.string<RoomLifecycle>().default('WAITING_FOR_PLAYER'),
  player1Connected: t.boolean().default(false),
  player2Connected: t.boolean().default(false),
  player1Ready: t.boolean().default(false),
  player2Ready: t.boolean().default(false),
  connectedPlayers: t.number().default(0),
  canStart: t.boolean().default(false),
  matchPhase: t.string<OnlineMatchPhase>().default('LOBBY'),
  timerSeconds: t.number().default(90),
  countdownSeconds: t.number().default(0),
  result: t.string().default(''),
  player1RematchRequested: t.boolean().default(false),
  player2RematchRequested: t.boolean().default(false),
  fighter1: OnlineFighterState,
  fighter2: OnlineFighterState
}, 'OnlineLobbyState');
export type OnlineLobbyState = SchemaType<typeof OnlineLobbyState>;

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
