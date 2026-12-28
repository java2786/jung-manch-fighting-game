import Phaser from 'phaser';
import { FighterModel, type FighterSnapshot, type MovementInput } from '../fighter/FighterModel';
import { loadCharacterMetadata, playFighterAnimation, registerCharacterAnimations } from '../fighter/CharacterAnimations';
import { PlayerController, PLAYER_2_MAPPING, type GameMode } from '../input/PlayerController';
import { Combatant } from '../combat/Combatant';
import { CombatEngine, type HitEvent } from '../combat/CombatEngine';
import type { AttackId } from '../combat/AttackDefinitions';
import { AIController, DEFAULT_AI_CONFIG, type AIState } from '../ai/AIController';
import { MatchManager, DEFAULT_MATCH_CONFIG, type MatchState } from '../match/MatchManager';
import type { Room } from '@colyseus/sdk';
import { OnlineLobbyState, type OnlineInput, type PlayerSlot } from '@jung-manch/shared';

type CombatantSnapshot = { fighter: FighterSnapshot; health: number; state: string; attack: AttackId | null; phase: string | null; cooldowns: Record<AttackId, number> };
type GameApi = {
  getState: () => { player: CombatantSnapshot; opponent: CombatantSnapshot; hits: HitEvent[]; matchState: MatchState; timeRemainingSeconds: number; countdownRemainingSeconds: number; aiState: AIState; mode: GameMode };
  positionOpponent: (x: number) => void;
  setOpponentBlocking: (blocked: boolean) => void;
  startOpponentAttack: (id: AttackId) => boolean;
  setHitboxVisualization: (enabled: boolean) => void;
  setAIEnabledForTesting: (enabled: boolean) => void;
  setSeparationEnabledForTesting: (enabled: boolean) => void;
  fastForwardCountdownForTesting: () => void;
  setRemainingTimeForTesting: (seconds: number) => void;
  setHealthForTesting: (fighter: 'player' | 'opponent', health: number) => void;
};

const characterIds = ['spoontail', 'kettleronin'] as const;
const attackIds: AttackId[] = ['light-punch', 'heavy-punch', 'light-kick', 'heavy-kick', 'special'];
const MINIMUM_FIGHTER_SEPARATION = 94;
const PLAYER_START_X = 435;
const OPPONENT_START_X = 870;
const STILL = { horizontal: 0 as const, jumpPressed: false, crouchHeld: false };
const RESULT_STATES: readonly MatchState[] = ['PLAYER_WON', 'OPPONENT_WON', 'DRAW'];

export class FightingScene extends Phaser.Scene {
  private player!: Combatant;
  private opponent!: Combatant;
  private playerSprite!: Phaser.GameObjects.Sprite;
  private opponentSprite!: Phaser.GameObjects.Sprite;
  private controller!: PlayerController;
  private playerTwoController!: PlayerController;
  private ai!: AIController;
  private readonly match = new MatchManager();
  private readonly combatEngine = new CombatEngine();
  private healthGraphics!: Phaser.GameObjects.Graphics;
  private hitboxGraphics!: Phaser.GameObjects.Graphics;
  private overlay!: Phaser.GameObjects.Rectangle;
  private overlayText!: Phaser.GameObjects.Text;
  private opponentLabel!: Phaser.GameObjects.Text;
  private controlsText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private stateText!: Phaser.GameObjects.Text;
  private aiEnabled = true;
  private mode: GameMode = 'SINGLE_PLAYER';
  private onlineLobbyOpen = false;
  private enforceSeparationEnabled = true;
  private showHitboxes = false;
  private lastHits: HitEvent[] = [];
  private readonly scaleFactor = 2.65;
  private aiRandomSeed = 0x4a554e47;
  private onlineRoom: Room<OnlineLobbyState> | null = null;
  private onlineSlot: PlayerSlot | null = null;
  private inputSequence = 0;
  private lastInputSentAt = 0;
  private pendingOnlineJump = false;
  private pendingOnlineAttack: AttackId | null = null;
  private remoteTarget: [number, number, number, number] | null = null;
  private netUpdateCount = 0;
  private netLastUpdateAt = 0;
  private netLatencyMs = -1;
  private netDebug = import.meta.env.DEV && new URLSearchParams(window.location.search).has('netdebug');
  private paused = false;
  private lastResultKey = '';
  private playerWasBlocking = false;
  private opponentWasBlocking = false;
  private onlineWasBlocking = false;

  public constructor() { super('FightingScene'); }

  public preload(): void {
    this.load.image('dojo-arena', '/assets/arenas/dojo-arena.png');
    for (const character of characterIds) this.load.image(`${character}-fallback-idle`, `/assets/characters/${character}/frames/idle-00.png`);
    this.load.on(Phaser.Loader.Events.FILE_COMPLETE, (key: string, type: string, data: unknown) => {
      if (type !== 'json' || !key.startsWith('animations-')) return;
      const metadata = data as { animations?: Array<{ frames?: Array<{ file: string }> }> };
      const character = key.slice('animations-'.length);
      for (const frame of metadata.animations?.flatMap((animation) => animation.frames ?? []) ?? []) {
        this.load.image(`${character}-frame-${frame.file}`, `/assets/characters/${character}/${frame.file}`);
      }
    });
    for (const character of characterIds) this.load.json(`animations-${character}`, `/assets/characters/${character}/animations.json`);
  }

  public create(): void {
    const { width, height } = this.scale;
    const arena = this.add.image(width / 2, height / 2, 'dojo-arena');
    arena.setScale(Math.max(width / arena.width, height / arena.height));
    const groundY = 590;
    const movement = { minX: 96, maxX: width - 96, groundY, moveSpeed: 320, jumpVelocity: -760, gravity: 1900 };
    const playerFighter = new FighterModel('spoontail', 'SpoonTail', PLAYER_START_X, movement);
    const opponentFighter = new FighterModel('kettleronin', 'KettleRonin', OPPONENT_START_X, movement);
    playerFighter.faceToward(opponentFighter.x);
    opponentFighter.faceToward(playerFighter.x);
    this.player = new Combatant(playerFighter);
    this.opponent = new Combatant(opponentFighter);
    this.ai = new AIController(this.opponent, DEFAULT_AI_CONFIG, () => this.nextAiRandom());

    for (const character of characterIds) registerCharacterAnimations(this, character, loadCharacterMetadata(this, character));
    this.playerSprite = this.add.sprite(playerFighter.x, groundY, this.initialTexture('spoontail')).setOrigin(0.5, 1).setScale(this.scaleFactor);
    this.opponentSprite = this.add.sprite(opponentFighter.x, groundY, this.initialTexture('kettleronin')).setOrigin(0.5, 1).setScale(this.scaleFactor);

    this.add.rectangle(width / 2, 88, width, 144, 0x111827, 0.42).setDepth(5);
    this.add.text(275, 41, 'SPOONTAIL', { color: '#fff7ed', fontSize: '19px', fontStyle: 'bold' }).setOrigin(0.5).setDepth(6);
    this.add.text(width - 275, 41, 'KETTLERONIN', { color: '#fff7ed', fontSize: '19px', fontStyle: 'bold' }).setOrigin(0.5).setDepth(6);
    this.timerText = this.add.text(width / 2, 40, '90', { color: '#fef3c7', fontSize: '32px', fontStyle: 'bold' }).setOrigin(0.5).setDepth(6);
    this.healthGraphics = this.add.graphics().setDepth(6);
    this.stateText = this.add.text(width / 2, 124, '', { color: '#bfdbfe', fontSize: '17px' }).setOrigin(0.5).setDepth(6);
    this.add.text(playerFighter.x, groundY + 18, 'PLAYER 1', { color: '#fff7ed', fontSize: '16px', fontStyle: 'bold', stroke: '#111827', strokeThickness: 4 }).setOrigin(0.5).setDepth(3);
    this.opponentLabel = this.add.text(opponentFighter.x, groundY + 18, 'COMPUTER', { color: '#fff7ed', fontSize: '16px', fontStyle: 'bold', stroke: '#111827', strokeThickness: 4 }).setOrigin(0.5).setDepth(3);
    this.controlsText = this.add.text(width / 2, height - 49, '', { color: '#fff', fontSize: '14px', fontStyle: 'bold', stroke: '#111827', strokeThickness: 4, align: 'center' }).setOrigin(0.5).setDepth(4);

    this.hitboxGraphics = this.add.graphics().setDepth(10);
    this.overlay = this.add.rectangle(width / 2, height * 0.51, 690, 270, 0x0b1120, 0.88).setDepth(20);
    this.overlayText = this.add.text(width / 2, height * 0.51, '', { color: '#fff7ed', fontSize: '38px', fontStyle: 'bold', align: 'center', lineSpacing: 14 }).setOrigin(0.5).setDepth(21);
    this.controller = new PlayerController(this);
    this.playerTwoController = new PlayerController(this, PLAYER_2_MAPPING, false);
    this.game.events.on('online-lobby:closed', this.handleOnlineLobbyClosed, this);
    this.game.events.on('online-match:connected', this.connectOnlineMatch, this);
    this.game.events.on('menu:play', this.handleMenuPlay, this);
    this.game.events.on('menu:select-mode', this.handleMenuModeSelect, this);
    this.game.events.on('menu:return', this.returnToMenu, this);
    this.game.events.on('pause:resume', this.resumeLocalMatch, this);
    this.game.events.on('menu:rematch', this.handleRematchAction, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off('online-lobby:closed', this.handleOnlineLobbyClosed, this);
      this.game.events.off('online-match:connected', this.connectOnlineMatch, this);
      this.game.events.off('menu:play', this.handleMenuPlay, this);
      this.game.events.off('menu:select-mode', this.handleMenuModeSelect, this);
      this.game.events.off('menu:return', this.returnToMenu, this);
      this.game.events.off('pause:resume', this.resumeLocalMatch, this);
      this.game.events.off('menu:rematch', this.handleRematchAction, this);
      void this.onlineRoom?.leave();
    });

    const api: GameApi = {
      getState: () => ({ player: this.snapshot(this.player), opponent: this.snapshot(this.opponent), hits: [...this.lastHits], matchState: this.match.state, timeRemainingSeconds: this.match.timeRemainingSeconds, countdownRemainingSeconds: this.match.countdownRemainingSeconds, aiState: this.ai.state, mode: this.mode }),
      positionOpponent: (x) => {
        this.opponent.fighter.setPosition(x);
        this.player.fighter.faceToward(x);
        this.opponent.fighter.faceToward(this.player.fighter.x);
      },
      setOpponentBlocking: (blocked) => this.opponent.setBlocking(blocked),
      startOpponentAttack: (id) => this.match.state === 'FIGHTING' && this.opponent.startAttack(id),
      setHitboxVisualization: (enabled) => { this.showHitboxes = enabled; },
      setAIEnabledForTesting: (enabled) => { this.aiEnabled = enabled; },
      setSeparationEnabledForTesting: (enabled) => { this.enforceSeparationEnabled = enabled; },
      fastForwardCountdownForTesting: () => { if (this.match.state === 'COUNTDOWN') this.match.countdownRemainingSeconds = 0; },
      setRemainingTimeForTesting: (seconds) => { if (this.match.state === 'FIGHTING') this.match.timeRemainingSeconds = Math.max(0, seconds); },
      setHealthForTesting: (fighter, health) => { (fighter === 'player' ? this.player : this.opponent).health = Math.max(0, Math.min(100, health)); }
    };
    this.game.canvas.tabIndex = 0;
    if (import.meta.env.DEV) {
      Object.assign(window, { __jungManchGame: api });
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => delete (window as Window & { __jungManchGame?: GameApi }).__jungManchGame);
    }
    this.game.canvas.dataset.fightingEnvironmentReady = 'true';
    this.game.canvas.dataset.playerRendered = 'true';
    this.game.canvas.dataset.opponentRendered = 'true';
    this.updatePresentation();
    this.game.canvas.dataset.gameReady = 'true';
    this.game.events.emit('game:ready');
  }

  public override update(_time: number, delta: number): void {
    const input = this.controller.read();
    const playerTwoInput = this.playerTwoController.read();
    if (import.meta.env.DEV && input.toggleHitboxes) this.showHitboxes = !this.showHitboxes;
    if (this.onlineLobbyOpen) return;
    if (this.onlineRoom) {
      this.sendOnlineInput(input, _time);
      this.interpolateOnline(delta);
      this.updatePresentation();
      return;
    }
    const dt = delta / 1000;
    if (this.match.state === 'READY' && input.selectedMode) {
      this.setMode(input.selectedMode);
      if (input.selectedMode === 'ONLINE_TWO_PLAYER') {
        this.game.events.emit('menu:hide');
        this.onlineLobbyOpen = true;
        this.game.events.emit('online-lobby:opened');
        this.updatePresentation();
        return;
      }
    }
    if (input.escapePressed) {
      this.resetMatch();
      this.paused = false;
      this.game.events.emit('menu:show');
      this.updatePresentation();
      return;
    }
    if (input.pausePressed && this.mode !== 'ONLINE_TWO_PLAYER' && (this.match.state === 'COUNTDOWN' || this.match.state === 'FIGHTING')) {
      this.paused = !this.paused;
      this.game.events.emit(this.paused ? 'menu:pause' : 'menu:pause-hide');
      if (this.paused) {
        this.controller.releaseInputs();
        this.playerTwoController.releaseInputs();
        this.scene.pause();
      }
    }
    if (this.paused) { this.updatePresentation(); return; }
    if (input.startMatchPressed) {
      if (RESULT_STATES.includes(this.match.state)) this.resetMatch();
      if (this.match.state === 'READY' && this.mode !== 'ONLINE_TWO_PLAYER') {
        this.match.start(); this.game.events.emit('menu:hide'); this.game.events.emit('audio:play', 'countdown');
      }
    }

    if (this.match.state === 'COUNTDOWN') {
      this.match.update(dt, this.player.health, this.opponent.health);
      this.updatePresentation();
      return;
    }
    if (this.match.state !== 'FIGHTING') {
      this.updatePresentation();
      return;
    }

    this.player.setBlocking(input.blockHeld);
    if (input.blockHeld && !this.playerWasBlocking) this.game.events.emit('audio:play', 'block');
    this.playerWasBlocking = input.blockHeld;
    if (input.attackPressed && this.player.startAttack(input.attackPressed)) this.playAttackCue(input.attackPressed);
    this.player.fighter.faceToward(this.opponent.fighter.x);
    let opponentInput: MovementInput = STILL;
    if (this.mode === 'LOCAL_TWO_PLAYER') {
      this.opponent.setBlocking(playerTwoInput.blockHeld);
      if (playerTwoInput.blockHeld && !this.opponentWasBlocking) this.game.events.emit('audio:play', 'block');
      this.opponentWasBlocking = playerTwoInput.blockHeld;
      if (playerTwoInput.attackPressed && this.opponent.startAttack(playerTwoInput.attackPressed)) this.playAttackCue(playerTwoInput.attackPressed);
      this.opponent.fighter.faceToward(this.player.fighter.x);
      opponentInput = playerTwoInput;
    } else if (this.aiEnabled) {
      const attackBeforeAIUpdate = this.opponent.currentAttack;
      opponentInput = this.ai.update(this.player, true, dt);
      if (this.opponent.currentAttack && this.opponent.currentAttack !== attackBeforeAIUpdate) this.playAttackCue(this.opponent.currentAttack);
    }
    const wasPlayerGrounded = this.player.fighter.grounded;
    const wasOpponentGrounded = this.opponent.fighter.grounded;
    if (input.jumpPressed && wasPlayerGrounded) this.game.events.emit('audio:play', 'jump');
    if (this.mode === 'LOCAL_TWO_PLAYER' && playerTwoInput.jumpPressed && wasOpponentGrounded) this.game.events.emit('audio:play', 'jump');
    this.player.fighter.update(input, dt);
    this.opponent.fighter.update(opponentInput, dt);
    if (!wasPlayerGrounded && this.player.fighter.grounded) this.game.events.emit('audio:play', 'land');
    if (this.mode === 'LOCAL_TWO_PLAYER' && !wasOpponentGrounded && this.opponent.fighter.grounded) this.game.events.emit('audio:play', 'land');
    this.enforceSeparation();

    const frameHits = this.combatEngine.updatePair(this.player, this.opponent, dt);
    if (frameHits.length > 0) {
      this.lastHits.push(...frameHits);
      for (const hit of frameHits) this.game.events.emit('audio:play', hit.attackId === 'special' ? 'special' : hit.blocked ? 'block' : 'hit');
    }
    this.match.update(dt, this.player.health, this.opponent.health);
    this.updatePresentation();
  }

  private enforceSeparation(): void {
    if (!this.enforceSeparationEnabled) return;
    const player = this.player.fighter;
    const opponent = this.opponent.fighter;
    if (player.x + MINIMUM_FIGHTER_SEPARATION > opponent.x) {
      player.setPosition(opponent.x - MINIMUM_FIGHTER_SEPARATION);
      if (player.x + MINIMUM_FIGHTER_SEPARATION > opponent.x) opponent.setPosition(player.x + MINIMUM_FIGHTER_SEPARATION);
    }
  }

  private resetMatch(): void {
    this.player.reset(PLAYER_START_X, 'right');
    this.opponent.reset(OPPONENT_START_X, 'left');
    this.match.reset();
    this.ai.reset();
    this.aiRandomSeed = 0x4a554e47;
    this.lastHits = [];
    this.showHitboxes = false;
  }

  private setMode(mode: GameMode): void {
    if (this.match.state !== 'READY' || this.mode === mode) return;
    this.mode = mode;
    this.ai.reset();
    this.opponent.setBlocking(false);
  }

  private handleOnlineLobbyClosed(): void {
    this.onlineLobbyOpen = false;
    if (this.match.state === 'READY') this.setMode('SINGLE_PLAYER');
    this.updatePresentation();
  }

  private handleMenuPlay(mode: GameMode): void {
    this.game.canvas.focus();
    if (mode === 'ONLINE_TWO_PLAYER') {
      this.setMode(mode); this.game.events.emit('menu:hide'); this.onlineLobbyOpen = true; this.game.events.emit('online-lobby:opened'); return;
    }
    this.setMode(mode);
    if (this.match.state === 'READY' && this.match.start()) {
      this.paused = false; this.lastResultKey = '';
      this.game.events.emit('menu:hide'); this.game.events.emit('audio:play', 'countdown');
      this.updatePresentation();
    }
  }

  private handleMenuModeSelect(mode: GameMode): void {
    if (this.match.state !== 'READY') return;
    this.setMode(mode);
    this.game.events.emit('menu:hide');
    this.game.canvas.focus();
    if (mode === 'ONLINE_TWO_PLAYER') {
      this.onlineLobbyOpen = true;
      this.game.events.emit('online-lobby:opened');
    }
    this.updatePresentation();
  }

  private returnToMenu(): void {
    this.game.events.emit('menu:hide');
    if (this.onlineRoom) { void this.onlineRoom.leave(); return; }
    if (this.scene.isPaused()) this.scene.resume();
    this.controller.releaseInputs();
    this.playerTwoController.releaseInputs();
    this.resetMatch(); this.paused = false; this.lastResultKey = '';
    this.game.events.emit('menu:show'); this.updatePresentation();
  }

  private resumeLocalMatch(): void {
    if (!this.paused || !this.scene.isPaused()) return;
    this.paused = false;
    this.controller.releaseInputs();
    this.playerTwoController.releaseInputs();
    this.game.events.emit('menu:pause-hide');
    this.scene.resume();
    this.game.canvas.focus();
  }

  private handleRematchAction(request: boolean): void {
    if (this.onlineRoom && this.onlineSlot) {
      this.onlineRoom.send('match:rematch', { request });
      return;
    }
    if (!request || !RESULT_STATES.includes(this.match.state)) return;
    this.resetMatch(); this.paused = false; this.lastResultKey = '';
    if (this.match.start()) { this.game.events.emit('menu:hide'); this.game.events.emit('audio:play', 'countdown'); }
    this.updatePresentation();
  }

  private updatePresentation(): void {
    this.syncSprite(this.playerSprite, this.player, 'spoontail');
    this.syncSprite(this.opponentSprite, this.opponent, 'kettleronin');
    this.drawHealthBars();
    this.drawHitboxes();
    this.timerText.setText(String(Math.ceil(this.match.timeRemainingSeconds)));
    this.stateText.setText(`MATCH ${this.match.state}  •  ${this.mode === 'SINGLE_PLAYER' ? `AI ${this.ai.state}` : 'LOCAL TWO PLAYER'}${this.showHitboxes ? '  •  HITBOXES ON' : ''}`);
    if (this.onlineRoom?.state.matchPhase === 'PLAYER_DISCONNECTED') this.stateText.setText('OPPONENT DISCONNECTED · WAITING FOR RECONNECT');
    if (this.onlineRoom && this.netDebug) this.stateText.setText(`NET ${this.onlineRoom.connection.isOpen ? 'CONNECTED' : 'LOST'}  •  ROOM ${this.onlineRoom.roomId}  •  P${this.onlineSlot}  •  RTT ${this.netLatencyMs < 0 ? '—' : `${Math.round(this.netLatencyMs)}ms`}  •  UPDATES ${this.netUpdateCount}  •  LAST ${Math.round(performance.now() - this.netLastUpdateAt)}ms`);
    this.opponentLabel.setText(this.mode === 'SINGLE_PLAYER' ? 'COMPUTER' : this.mode === 'LOCAL_TWO_PLAYER' ? 'PLAYER 2' : 'REMOTE PLAYER');
    this.controlsText.setText(this.mode === 'SINGLE_PLAYER'
      ? 'P1  A/D MOVE  W JUMP  S CROUCH  J/K PUNCH  U/I KICK  O SPECIAL  L BLOCK  H HITBOXES\nREADY: 1 SINGLE PLAYER  •  2 LOCAL TWO PLAYER  •  3 ONLINE  •  ENTER START'
      : this.mode === 'LOCAL_TWO_PLAYER'
        ? 'P1  A/D MOVE  W JUMP  S CROUCH  J/K PUNCH  U/I KICK  O SPECIAL  L BLOCK\nP2  ←/→ MOVE  ↑ JUMP  ↓ CROUCH  NUM 1/2 PUNCH  NUM 4/5 KICK  NUM 6 SPECIAL  RSHIFT BLOCK  •  H HITBOXES'
        : this.onlineRoom ? `ONLINE PLAYER ${this.onlineSlot}  •  A/D MOVE  W JUMP  S CROUCH  J/K PUNCH  U/I KICK  O SPECIAL  L BLOCK` : 'ONLINE TWO PLAYER  •  CREATE OR JOIN A PRIVATE ROOM IN THE LOBBY');
    if (this.mode === 'ONLINE_TWO_PLAYER' && this.onlineRoom) this.controlsText.setText(`ONLINE PLAYER ${this.onlineSlot}  •  A/D MOVE  W JUMP  S CROUCH  J/K PUNCH  U/I KICK  O SPECIAL  L BLOCK\nOnline match cannot be paused locally · Escape leaves the room`);
    this.updateOverlay();
    const canvas = this.game.canvas;
    canvas.dataset.matchState = this.match.state;
    canvas.dataset.matchPaused = String(this.paused);
    canvas.dataset.matchTime = String(Math.ceil(this.match.timeRemainingSeconds));
    canvas.dataset.countdown = String(Math.ceil(this.match.countdownRemainingSeconds));
    canvas.dataset.playerState = this.player.state;
    canvas.dataset.playerFacing = this.player.fighter.facing;
    canvas.dataset.playerGrounded = String(this.player.fighter.grounded);
    canvas.dataset.playerX = String(Math.round(this.player.fighter.x));
    canvas.dataset.opponentX = String(Math.round(this.opponent.fighter.x));
    canvas.dataset.playerHealth = String(this.player.health);
    canvas.dataset.playerHealthRatio = String(this.player.health / 100);
    canvas.dataset.opponentState = this.opponent.state;
    canvas.dataset.opponentGrounded = String(this.opponent.fighter.grounded);
    canvas.dataset.opponentHealth = String(this.opponent.health);
    canvas.dataset.opponentHealthRatio = String(this.opponent.health / 100);
    canvas.dataset.aiState = this.ai.state;
    canvas.dataset.gameMode = this.mode;
    canvas.dataset.playerAttack = this.player.currentAttack ?? '';
    canvas.dataset.playerAttackPhase = this.player.attackPhase ?? '';
    canvas.dataset.playerAnimation = this.playerSprite?.anims.currentAnim?.key ?? 'none';
    canvas.dataset.opponentAnimation = this.opponentSprite?.anims.currentAnim?.key ?? 'none';
    canvas.dataset.hitboxesVisible = String(this.showHitboxes);
    if (RESULT_STATES.includes(this.match.state)) this.presentResult();
    if (this.onlineRoom && RESULT_STATES.includes(this.match.state)) {
      const slot = this.onlineSlot!;
      this.game.events.emit('menu:rematch-status', slot === 1 ? this.onlineRoom.state.player1RematchRequested : this.onlineRoom.state.player2RematchRequested, slot === 1 ? this.onlineRoom.state.player2RematchRequested : this.onlineRoom.state.player1RematchRequested);
    }
  }

  private presentResult(): void {
    const key = `${this.match.state}:${this.player.health}:${this.opponent.health}`;
    if (key === this.lastResultKey) return;
    this.lastResultKey = key;
    const winner = this.match.state === 'PLAYER_WON' ? (this.mode === 'LOCAL_TWO_PLAYER' ? 'PLAYER 1 WINS' : 'SPOONTAIL WINS') : this.match.state === 'OPPONENT_WON' ? (this.mode === 'LOCAL_TWO_PLAYER' ? 'PLAYER 2 WINS' : 'KETTLERONIN WINS') : this.onlineRoom?.state.matchPhase === 'MATCH_ABANDONED' ? 'MATCH ABANDONED' : 'DRAW';
    this.game.events.emit('menu:result', { title: winner, player1Health: this.player.health, player2Health: this.opponent.health, duration: DEFAULT_MATCH_CONFIG.durationSeconds - this.match.timeRemainingSeconds, online: Boolean(this.onlineRoom), slot: this.onlineSlot });
    if (this.player.health === 0 || this.opponent.health === 0) this.game.events.emit('audio:play', 'knockout');
    this.game.events.emit('audio:play', this.match.state === 'PLAYER_WON' ? 'victory' : this.match.state === 'OPPONENT_WON' ? 'defeat' : 'knockout');
  }

  private connectOnlineMatch(room: Room<OnlineLobbyState>, slot: PlayerSlot): void {
    this.onlineRoom = room; this.onlineSlot = slot; this.inputSequence = 0; this.mode = 'ONLINE_TWO_PLAYER'; this.onlineLobbyOpen = false;
    room.onStateChange((state) => {
      const source = state.fighter1; const target = state.fighter2;
      this.applyOnlineFighter(this.player, source); this.applyOnlineFighter(this.opponent, target);
      this.remoteTarget = [source.x, source.y, target.x, target.y];
      this.match.timeRemainingSeconds = state.timerSeconds; this.match.countdownRemainingSeconds = state.countdownSeconds;
      const wasResult = RESULT_STATES.includes(this.match.state);
      this.match.state = state.matchPhase === 'COUNTDOWN' ? 'COUNTDOWN' : state.matchPhase === 'FIGHTING' || state.matchPhase === 'PLAYER_DISCONNECTED' ? 'FIGHTING' : state.matchPhase === 'PLAYER_1_WON' ? 'PLAYER_WON' : state.matchPhase === 'PLAYER_2_WON' ? 'OPPONENT_WON' : state.matchPhase === 'DRAW' || state.matchPhase === 'MATCH_ABANDONED' ? 'DRAW' : 'READY';
      if (wasResult && state.matchPhase === 'COUNTDOWN') { this.lastResultKey = ''; this.game.events.emit('menu:hide'); this.game.events.emit('audio:play', 'countdown'); }
      this.netUpdateCount += 1; this.netLastUpdateAt = performance.now(); this.updatePresentation();
    });
    room.onMessage<{ sentAt: number }>('net:pong', (message) => { this.netLatencyMs = Math.max(0, performance.now() - message.sentAt); });
    room.onLeave(() => { this.onlineRoom = null; this.onlineSlot = null; this.remoteTarget = null; this.match.state = 'READY'; this.mode = 'SINGLE_PLAYER'; this.lastResultKey = ''; this.game.events.emit('menu:show'); this.updatePresentation(); });
    this.stateText.setText(`ONLINE MATCH  •  PLAYER ${slot}`);
  }

  private applyOnlineFighter(combatant: Combatant, source: OnlineLobbyState['fighter1']): void {
    combatant.fighter.velocityY = source.velocityY;
    combatant.fighter.grounded = source.grounded; combatant.fighter.facing = source.facing as 'left' | 'right';
    combatant.fighter.state = source.movementState as typeof combatant.fighter.state;
    combatant.health = source.health;
    combatant.currentAttack = (source.attack || null) as AttackId | null;
    combatant.attackPhase = (source.attackPhase || null) as typeof combatant.attackPhase;
  }

  private sendOnlineInput(input: ReturnType<PlayerController['read']>, now: number): void {
    const room = this.onlineRoom;
    if (!room) return;
    if (input.escapePressed) { void room.leave(); return; }
    this.pendingOnlineJump ||= input.jumpPressed;
    this.pendingOnlineAttack ??= input.attackPressed;
    if (input.jumpPressed) this.game.events.emit('audio:play', 'jump');
    if (input.blockHeld && !this.onlineWasBlocking) this.game.events.emit('audio:play', 'block');
    this.onlineWasBlocking = input.blockHeld;
    if (input.attackPressed) this.playAttackCue(input.attackPressed);
    if (now - this.lastInputSentAt < 50) return;
    if (room.state.matchPhase !== 'COUNTDOWN' && room.state.matchPhase !== 'FIGHTING') return;
    this.lastInputSentAt = now;
    const payload: OnlineInput = { sequence: ++this.inputSequence, horizontal: input.horizontal, jumpPressed: this.pendingOnlineJump, crouchHeld: input.crouchHeld, blockHeld: input.blockHeld, attack: this.pendingOnlineAttack ?? '' };
    this.pendingOnlineJump = false; this.pendingOnlineAttack = null;
    room.send('player:input', payload);
    if (this.netDebug && this.inputSequence % 20 === 0) room.send('net:ping', { sentAt: performance.now() });
  }

  private playAttackCue(id: AttackId): void {
    const cue = id === 'special' ? 'special' : id === 'light-punch' ? 'lightAttack' : id === 'heavy-punch' ? 'heavyAttack' : id === 'light-kick' ? 'lightKick' : 'heavyKick';
    this.game.events.emit('audio:play', cue);
  }

  private interpolateOnline(delta: number): void {
    if (!this.remoteTarget) return;
    const factor = Math.min(1, Math.max(0, delta / 70));
    const [px, py, ox, oy] = this.remoteTarget;
    this.player.fighter.x += (px - this.player.fighter.x) * factor; this.player.fighter.y += (py - this.player.fighter.y) * factor;
    this.opponent.fighter.x += (ox - this.opponent.fighter.x) * factor; this.opponent.fighter.y += (oy - this.opponent.fighter.y) * factor;
  }

  private drawHealthBars(): void {
    const graphics = this.healthGraphics;
    graphics.clear();
    const barY = 76;
    const barHeight = 27;
    const barWidth = 440;
    const playerX = 65;
    const opponentX = 775;
    const playerHealthWidth = barWidth * this.player.health / 100;
    const opponentHealthWidth = barWidth * this.opponent.health / 100;

    // Red damage track with a green live portion keeps health readable
    // without the former solid charcoal bar backing.
    graphics.fillStyle(0xb91c1c, 0.72).fillRect(playerX, barY, barWidth, barHeight);
    graphics.fillStyle(0xb91c1c, 0.72).fillRect(opponentX, barY, barWidth, barHeight);
    graphics.fillStyle(0x22c55e, 1).fillRect(playerX, barY, playerHealthWidth, barHeight);
    graphics.fillStyle(0x22c55e, 1).fillRect(opponentX + barWidth - opponentHealthWidth, barY, opponentHealthWidth, barHeight);

    // A slim inset highlight and warm outline give the bars definition
    // while leaving the arena visible around them.
    graphics.fillStyle(0xffffff, 0.2).fillRect(playerX + 2, barY + 2, Math.max(0, playerHealthWidth - 4), 3);
    graphics.fillStyle(0xffffff, 0.2).fillRect(opponentX + barWidth - opponentHealthWidth + 2, barY + 2, Math.max(0, opponentHealthWidth - 4), 3);
    graphics.lineStyle(2, 0xfef3c7, 0.9).strokeRect(playerX, barY, barWidth, barHeight).strokeRect(opponentX, barY, barWidth, barHeight);
  }

  private updateOverlay(): void {
    const { width, height } = this.scale;
    const visible = this.match.state !== 'FIGHTING';
    this.overlay.setVisible(visible).setPosition(width / 2, height * 0.51);
    this.overlayText.setVisible(visible).setPosition(width / 2, height * 0.51);
    let message: string;
    if (this.match.state === 'READY') message = `READY?\n${this.mode === 'SINGLE_PLAYER' ? '▶ 1  SINGLE PLAYER' : '   1  SINGLE PLAYER'}\n${this.mode === 'LOCAL_TWO_PLAYER' ? '▶ 2  LOCAL TWO PLAYER' : '   2  LOCAL TWO PLAYER'}\n${this.mode === 'ONLINE_TWO_PLAYER' ? '▶ 3  ONLINE TWO PLAYER' : '   3  ONLINE TWO PLAYER'}\n${this.mode === 'ONLINE_TWO_PLAYER' ? 'CREATE OR JOIN IN LOBBY' : 'PRESS ENTER TO START'}`;
    else if (this.match.state === 'COUNTDOWN') message = String(Math.max(1, Math.ceil(this.match.countdownRemainingSeconds)));
    else if (this.match.state === 'PLAYER_WON') message = `${this.mode === 'LOCAL_TWO_PLAYER' ? 'PLAYER 1' : 'SPOONTAIL'} WINS\nENTER REMATCH  •  ESC READY`;
    else if (this.match.state === 'OPPONENT_WON') message = `${this.mode === 'LOCAL_TWO_PLAYER' ? 'PLAYER 2' : 'KETTLERONIN'} WINS\nENTER REMATCH  •  ESC READY`;
    else if (this.match.state === 'DRAW') message = 'DRAW\nENTER REMATCH  •  ESC READY';
    else message = '';
    this.overlayText.setText(message);
  }

  private syncSprite(sprite: Phaser.GameObjects.Sprite, combatant: Combatant, characterId: string): void {
    sprite.setPosition(combatant.fighter.x, combatant.fighter.y).setFlipX(combatant.fighter.facing === 'left');
    const outcomePose = RESULT_STATES.includes(this.match.state)
      ? (this.match.state === 'DRAW' ? undefined : (this.match.state === 'PLAYER_WON') === (combatant === this.player) ? 'victory' : 'defeat')
      : undefined;
    playFighterAnimation(sprite, characterId, combatant.fighter.state, combatant.attackDefinition?.animation, outcomePose);
  }

  private drawHitboxes(): void {
    this.hitboxGraphics.clear();
    if (!this.showHitboxes) return;
    this.hitboxGraphics.lineStyle(3, 0xff3b30, 1);
    for (const combatant of [this.player, this.opponent]) {
      const box = combatant.activeHitbox;
      if (box) this.hitboxGraphics.strokeRect(box.x, box.y, box.width, box.height);
    }
  }

  private snapshot(combatant: Combatant): CombatantSnapshot {
    return {
      fighter: combatant.fighter.snapshot(), health: combatant.health, state: combatant.state,
      attack: combatant.currentAttack, phase: combatant.attackPhase,
      cooldowns: Object.fromEntries(attackIds.map((id) => [id, combatant.cooldownRemaining(id)])) as Record<AttackId, number>
    };
  }

  private nextAiRandom(): number {
    this.aiRandomSeed = (Math.imul(this.aiRandomSeed, 1664525) + 1013904223) >>> 0;
    return this.aiRandomSeed / 0x1_0000_0000;
  }

  private initialTexture(characterId: string): string {
    const idleKey = `${characterId}-idle`;
    return this.anims.exists(idleKey) ? `${characterId}-frame-frames/idle-00.png` : `${characterId}-fallback-idle`;
  }
}
