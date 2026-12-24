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
  canStart: 'boolean'
});

export type ReadyMessage = { ready: boolean };
export type RoomAssignmentMessage = { slot: PlayerSlot };
export type RoomErrorMessage = { code: 'INVALID_MESSAGE' | 'INVALID_STATE'; message: string };
export type MatchReadyMessage = { roomCode: string; status: 'MATCH_STARTING' };
