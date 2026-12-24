import Phaser from 'phaser';
import { FighterModel, type FighterSnapshot, type MovementInput } from '../fighter/FighterModel';
import { loadCharacterMetadata, playFighterAnimation, registerCharacterAnimations } from '../fighter/CharacterAnimations';
import { PlayerController, PLAYER_2_MAPPING, type GameMode } from '../input/PlayerController';
import { Combatant } from '../combat/Combatant';
import { CombatEngine, type HitEvent } from '../combat/CombatEngine';
import type { AttackId } from '../combat/AttackDefinitions';
import { AIController, DEFAULT_AI_CONFIG, type AIState } from '../ai/AIController';
import { MatchManager, type MatchState } from '../match/MatchManager';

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
  private readonly scaleFactor = 2.15;
  private aiRandomSeed = 0x4a554e47;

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

    this.add.rectangle(width / 2, 88, width, 144, 0x111827, 0.82).setDepth(5);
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
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off('online-lobby:closed', this.handleOnlineLobbyClosed, this));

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
    Object.assign(window, { __jungManchGame: api });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => delete (window as Window & { __jungManchGame?: GameApi }).__jungManchGame);
    this.game.canvas.dataset.fightingEnvironmentReady = 'true';
    this.game.canvas.dataset.playerRendered = 'true';
    this.game.canvas.dataset.opponentRendered = 'true';
    this.updatePresentation();
  }

  public override update(_time: number, delta: number): void {
    const input = this.controller.read();
    const playerTwoInput = this.playerTwoController.read();
    if (input.toggleHitboxes) this.showHitboxes = !this.showHitboxes;
    if (this.onlineLobbyOpen) return;
    const dt = delta / 1000;
    if (this.match.state === 'READY' && input.selectedMode) {
      this.setMode(input.selectedMode);
      if (input.selectedMode === 'ONLINE_TWO_PLAYER') {
        this.onlineLobbyOpen = true;
        this.game.events.emit('online-lobby:opened');
        this.updatePresentation();
        return;
      }
    }
    if (input.escapePressed) {
      this.resetMatch();
      this.updatePresentation();
      return;
    }
    if (input.startMatchPressed) {
      if (RESULT_STATES.includes(this.match.state)) this.resetMatch();
      if (this.match.state === 'READY' && this.mode !== 'ONLINE_TWO_PLAYER') this.match.start();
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
    if (input.attackPressed) this.player.startAttack(input.attackPressed);
    this.player.fighter.faceToward(this.opponent.fighter.x);
    let opponentInput: MovementInput = STILL;
    if (this.mode === 'LOCAL_TWO_PLAYER') {
      this.opponent.setBlocking(playerTwoInput.blockHeld);
      if (playerTwoInput.attackPressed) this.opponent.startAttack(playerTwoInput.attackPressed);
      this.opponent.fighter.faceToward(this.player.fighter.x);
      opponentInput = playerTwoInput;
    } else if (this.aiEnabled) {
      opponentInput = this.ai.update(this.player, true, dt);
    }
    this.player.fighter.update(input, dt);
    this.opponent.fighter.update(opponentInput, dt);
    this.enforceSeparation();

    const frameHits = this.combatEngine.updatePair(this.player, this.opponent, dt);
    if (frameHits.length > 0) this.lastHits.push(...frameHits);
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

  private updatePresentation(): void {
    this.syncSprite(this.playerSprite, this.player, 'spoontail');
    this.syncSprite(this.opponentSprite, this.opponent, 'kettleronin');
    this.drawHealthBars();
    this.drawHitboxes();
    this.timerText.setText(String(Math.ceil(this.match.timeRemainingSeconds)));
    this.stateText.setText(`MATCH ${this.match.state}  •  ${this.mode === 'SINGLE_PLAYER' ? `AI ${this.ai.state}` : 'LOCAL TWO PLAYER'}${this.showHitboxes ? '  •  HITBOXES ON' : ''}`);
    this.opponentLabel.setText(this.mode === 'SINGLE_PLAYER' ? 'COMPUTER' : this.mode === 'LOCAL_TWO_PLAYER' ? 'PLAYER 2' : 'REMOTE PLAYER');
    this.controlsText.setText(this.mode === 'SINGLE_PLAYER'
      ? 'P1  A/D MOVE  W JUMP  S CROUCH  J/K PUNCH  U/I KICK  O SPECIAL  L BLOCK  H HITBOXES\nREADY: 1 SINGLE PLAYER  •  2 LOCAL TWO PLAYER  •  3 ONLINE  •  ENTER START'
      : this.mode === 'LOCAL_TWO_PLAYER'
        ? 'P1  A/D MOVE  W JUMP  S CROUCH  J/K PUNCH  U/I KICK  O SPECIAL  L BLOCK\nP2  ←/→ MOVE  ↑ JUMP  ↓ CROUCH  NUM 1/2 PUNCH  NUM 4/5 KICK  NUM 6 SPECIAL  RSHIFT BLOCK  •  H HITBOXES'
        : 'ONLINE TWO PLAYER  •  CREATE OR JOIN A PRIVATE ROOM IN THE LOBBY');
    this.updateOverlay();
    const canvas = this.game.canvas;
    canvas.dataset.matchState = this.match.state;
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
  }

  private drawHealthBars(): void {
    const graphics = this.healthGraphics;
    graphics.clear();
    graphics.fillStyle(0x374151, 1).fillRect(65, 76, 440, 27).fillRect(775, 76, 440, 27);
    graphics.fillStyle(0x22c55e, 1).fillRect(65, 76, 440 * this.player.health / 100, 27);
    const opponentWidth = 440 * this.opponent.health / 100;
    graphics.fillStyle(0xef4444, 1).fillRect(1215 - opponentWidth, 76, opponentWidth, 27);
    graphics.lineStyle(2, 0xfef3c7, 1).strokeRect(65, 76, 440, 27).strokeRect(775, 76, 440, 27);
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
    playFighterAnimation(sprite, characterId, combatant.fighter.state, combatant.attackDefinition?.animation);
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
