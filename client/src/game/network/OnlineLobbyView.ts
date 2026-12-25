/// <reference types="vite/client" />
import { Client, type Room } from '@colyseus/sdk';
import { OnlineLobbyState, PRIVATE_ROOM_NAME, isValidRoomCode, type MatchReadyMessage, type PlayerSlot, type RoomAssignmentMessage, type RoomErrorMessage } from '@jung-manch/shared';

type LobbyElements = {
  roomCodeInput: HTMLInputElement;
  createButton: HTMLButtonElement;
  joinButton: HTMLButtonElement;
  readyButton: HTMLButtonElement;
  leaveButton: HTMLButtonElement;
  backButton: HTMLButtonElement;
  entryPanel: HTMLElement;
  activePanel: HTMLElement;
  connectionStatus: HTMLElement;
  error: HTMLElement;
  code: HTMLElement;
  player1: HTMLElement;
  player2: HTMLElement;
  lobbyStatus: HTMLElement;
  matchReady: HTMLElement;
};

type ViteEnvironment = ImportMetaEnv & { VITE_COLYSEUS_ENDPOINT?: string };
const DEFAULT_DEVELOPMENT_ENDPOINT = 'ws://127.0.0.1:2567';

export class OnlineLobbyView {
  private readonly elements: LobbyElements;
  private room: Room<OnlineLobbyState> | null = null;
  private playerSlot: PlayerSlot | null = null;
  private isLeaving = false;
  private connectionState = 'Not connected';

  public constructor(private readonly root: HTMLElement, private readonly onBack: () => void, private readonly onMatch: (room: Room<OnlineLobbyState>, slot: PlayerSlot) => void, private readonly playUiCue: (cue: 'menuClick' | 'confirm') => void = () => undefined) {
    root.innerHTML = `
      <section class="online-lobby-card" role="dialog" aria-modal="true" aria-labelledby="online-lobby-title">
        <header><p class="lobby-kicker">JUNG MANCH / ONLINE</p><h1 id="online-lobby-title">Private Match Lobby</h1><p>Connect two players before the online match stage.</p></header>
        <p class="lobby-connection" data-testid="connection-status">Not connected</p>
        <p class="lobby-error" data-testid="lobby-error" role="alert" hidden></p>
        <div class="lobby-entry" data-testid="lobby-entry">
          <button type="button" data-action="create">Create Room</button>
          <label for="lobby-room-code">Join with room code</label>
          <div class="lobby-join-row"><input id="lobby-room-code" data-testid="room-code-input" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" /><button type="button" data-action="join">Join Room</button></div>
        </div>
        <div class="lobby-active" data-testid="active-lobby" hidden>
          <p class="lobby-code-label">ROOM CODE</p><strong class="lobby-code" data-testid="room-code">------</strong>
          <p class="lobby-status" data-testid="room-status">WAITING_FOR_PLAYER</p>
          <div class="lobby-players"><p data-testid="player-1-status">Player 1: waiting</p><p data-testid="player-2-status">Player 2: waiting</p></div>
          <p class="lobby-match-ready" data-testid="match-ready" hidden>Both players are ready. Match start is confirmed.</p>
          <div class="lobby-actions"><button type="button" data-action="ready" disabled>Ready</button><button type="button" class="lobby-secondary" data-action="leave">Leave Room</button></div>
        </div>
        <button type="button" class="lobby-back" data-action="back">Back to Modes</button>
      </section>`;
    this.elements = this.collectElements(root);
    this.elements.roomCodeInput.addEventListener('input', () => {
      this.elements.roomCodeInput.value = this.elements.roomCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    });
    this.elements.createButton.addEventListener('click', () => { this.playUiCue('confirm'); void this.createRoom(); });
    this.elements.joinButton.addEventListener('click', () => { this.playUiCue('confirm'); void this.joinRoom(); });
    this.elements.readyButton.addEventListener('click', () => { this.playUiCue('confirm'); this.toggleReady(); });
    this.elements.leaveButton.addEventListener('click', () => { this.playUiCue('menuClick'); void this.leaveRoom(); });
    this.elements.backButton.addEventListener('click', () => { this.playUiCue('menuClick'); void this.backToModes(); });
    this.hide();
  }

  public show(): void {
    this.root.hidden = false;
    this.render();
  }

  public hide(): void { this.root.hidden = true; }

  public async dispose(): Promise<void> {
    await this.leaveRoom();
    this.root.remove();
  }

  private async createRoom(): Promise<void> {
    await this.connect(async (client) => client.create<OnlineLobbyState>(PRIVATE_ROOM_NAME, { operation: 'create' }));
  }

  private async joinRoom(): Promise<void> {
    const code = this.elements.roomCodeInput.value.trim().toUpperCase();
    if (!isValidRoomCode(code)) {
      this.showError('Enter a six-character code using the displayed letters and numbers.');
      return;
    }
    await this.connect(async (client) => client.joinById<OnlineLobbyState>(code, { operation: 'join', roomCode: code }));
  }

  private async connect(join: (client: Client) => Promise<Room<OnlineLobbyState>>): Promise<void> {
    if (this.room) return;
    this.clearError();
    this.setBusy(true);
    this.connectionState = 'Connecting…';
    this.render();
    const endpoint = this.getEndpoint();
    if (!endpoint) {
      this.connectionState = 'Not connected';
      this.setBusy(false);
      this.render();
      this.showError(import.meta.env.PROD
        ? 'Online rooms need a secure wss:// server URL in VITE_COLYSEUS_ENDPOINT. Configure it and rebuild the client.'
        : 'Online rooms are not configured for this build. Set VITE_COLYSEUS_ENDPOINT and rebuild the client.');
      return;
    }
    try {
      const room = await join(new Client(endpoint));
      this.room = room;
      this.connectionState = 'Connected';
      room.onStateChange((state) => this.renderState(state));
      room.onMessage<RoomAssignmentMessage>('lobby:assignment', (message) => {
        if (message && (message.slot === 1 || message.slot === 2)) this.playerSlot = message.slot;
        this.render();
      });
      room.onMessage<RoomErrorMessage>('room:error', (message) => this.showError(message?.message ?? 'The server rejected that lobby action.'));
      room.onMessage<MatchReadyMessage>('match:ready', () => {
        this.elements.matchReady.hidden = false;
        this.render();
      });
      room.onMessage<{ message?: string }>('room:closed', (message) => this.showError(message?.message ?? 'This room closed.'));
      room.send('lobby:identify', {});
      room.onLeave((_code, reason) => {
        this.room = null;
        this.playerSlot = null;
        this.connectionState = this.isLeaving ? 'Disconnected' : 'Connection lost';
        this.elements.entryPanel.hidden = false;
        this.elements.activePanel.hidden = true;
        if (!this.isLeaving) this.showError(reason || 'The room connection closed. Create or join another room.');
        this.isLeaving = false;
        this.render();
      });
      this.elements.entryPanel.hidden = true;
      this.elements.activePanel.hidden = false;
      this.setBusy(false);
      this.renderState(room.state);
    } catch (error) {
      this.connectionState = 'Not connected';
      this.setBusy(false);
      this.render();
      this.showError(this.friendlyError(error));
    }
  }

  private toggleReady(): void {
    const room = this.room;
    const slot = this.playerSlot;
    if (!room || !slot || room.state.status === 'MATCH_STARTING' || room.state.status === 'CLOSED') return;
    const currentReady = slot === 1 ? room.state.player1Ready : room.state.player2Ready;
    room.send('lobby:ready', { ready: !currentReady });
  }

  private async leaveRoom(): Promise<void> {
    const room = this.room;
    if (!room) return;
    this.isLeaving = true;
    this.connectionState = 'Leaving room…';
    this.render();
    try { await room.leave(); }
    catch { this.isLeaving = false; }
    if (this.room === room) {
      this.room = null;
      this.playerSlot = null;
      this.connectionState = 'Disconnected';
      this.elements.entryPanel.hidden = false;
      this.elements.activePanel.hidden = true;
      this.isLeaving = false;
      this.render();
    }
  }

  private async backToModes(): Promise<void> {
    await this.leaveRoom();
    this.hide();
    this.clearError();
    this.onBack();
  }

  private renderState(state: OnlineLobbyState): void {
    if (state.matchPhase !== 'LOBBY' && this.room && this.playerSlot && state.matchPhase !== 'PLAYER_DISCONNECTED') {
      const room = this.room; const slot = this.playerSlot;
      this.room = null; this.hide(); this.onMatch(room, slot); return;
    }
    this.elements.code.textContent = state.roomCode || '------';
    this.elements.lobbyStatus.textContent = state.status;
    this.elements.player1.textContent = `Player 1: ${state.player1Connected ? state.player1Ready ? 'connected · ready' : 'connected · not ready' : 'waiting'}`;
    this.elements.player2.textContent = `Player 2: ${state.player2Connected ? state.player2Ready ? 'connected · ready' : 'connected · not ready' : 'waiting'}`;
    const ownReady = this.playerSlot === 1 ? state.player1Ready : this.playerSlot === 2 ? state.player2Ready : false;
    this.elements.readyButton.textContent = ownReady ? 'Not Ready' : 'Ready';
    this.elements.readyButton.disabled = !this.playerSlot || state.status === 'MATCH_STARTING' || state.status === 'CLOSED';
    if (state.status !== 'MATCH_STARTING') this.elements.matchReady.hidden = true;
    this.render();
  }

  private render(): void {
    this.elements.connectionStatus.textContent = this.connectionState;
    this.elements.entryPanel.hidden = Boolean(this.room);
    this.elements.activePanel.hidden = !this.room;
    this.elements.readyButton.disabled = !this.room || !this.playerSlot || this.room.state.status === 'MATCH_STARTING' || this.room.state.status === 'CLOSED';
  }

  private setBusy(busy: boolean): void {
    this.elements.createButton.disabled = busy;
    this.elements.joinButton.disabled = busy;
    this.elements.roomCodeInput.disabled = busy;
  }

  private showError(message: string): void {
    this.elements.error.textContent = message;
    this.elements.error.hidden = false;
  }

  private clearError(): void {
    this.elements.error.textContent = '';
    this.elements.error.hidden = true;
  }

  private friendlyError(error: unknown): string {
    const message = error instanceof Error ? error.message : String(error);
    const normalized = message.toLowerCase();
    if (normalized.includes('full') || normalized.includes('locked') || normalized.includes('max clients')) return 'This room already has two players.';
    if (normalized.includes('not found') || normalized.includes('could not find') || normalized.includes('no room')) return 'No waiting room was found for that code.';
    if (normalized.includes('invalid room code')) return 'That room code is invalid or has expired.';
    if (normalized.includes('fetch') || normalized.includes('network') || normalized.includes('failed to')) return 'Could not connect to the game server. Check the server URL and try again.';
    return message || 'Could not connect to that room. Check the code and try again.';
  }

  private getEndpoint(): string {
    const configured = (import.meta.env as ViteEnvironment).VITE_COLYSEUS_ENDPOINT?.trim();
    const endpoint = configured || (import.meta.env.DEV ? DEFAULT_DEVELOPMENT_ENDPOINT : '');
    if (!endpoint) return '';
    try {
      const url = new URL(endpoint);
      if (url.protocol !== 'ws:' && url.protocol !== 'wss:') return '';
      if (import.meta.env.PROD && url.protocol !== 'wss:') return '';
      if (window.location.protocol === 'https:' && url.protocol !== 'wss:') return '';
      return endpoint;
    } catch { return ''; }
  }

  private collectElements(root: HTMLElement): LobbyElements {
    const query = <T extends HTMLElement>(selector: string): T => {
      const element = root.querySelector<T>(selector);
      if (!element) throw new Error(`Online lobby is missing ${selector}`);
      return element;
    };
    return {
      roomCodeInput: query('[data-testid="room-code-input"]'), createButton: query('[data-action="create"]'),
      joinButton: query('[data-action="join"]'), readyButton: query('[data-action="ready"]'),
      leaveButton: query('[data-action="leave"]'), backButton: query('[data-action="back"]'),
      entryPanel: query('[data-testid="lobby-entry"]'), activePanel: query('[data-testid="active-lobby"]'),
      connectionStatus: query('[data-testid="connection-status"]'), error: query('[data-testid="lobby-error"]'),
      code: query('[data-testid="room-code"]'), player1: query('[data-testid="player-1-status"]'),
      player2: query('[data-testid="player-2-status"]'), lobbyStatus: query('[data-testid="room-status"]'),
      matchReady: query('[data-testid="match-ready"]')
    };
  }
}
