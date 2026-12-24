import Phaser from 'phaser';
import { FighterModel, type FighterSnapshot } from '../fighter/FighterModel';
import { loadCharacterMetadata, playFighterAnimation, registerCharacterAnimations } from '../fighter/CharacterAnimations';
import { PlayerController } from '../input/PlayerController';
import { Combatant } from '../combat/Combatant';
import { CombatEngine, type HitEvent } from '../combat/CombatEngine';
import type { AttackId } from '../combat/AttackDefinitions';

type CombatantSnapshot = { fighter: FighterSnapshot; health: number; state: string; attack: AttackId | null; phase: string | null; cooldowns: Record<AttackId, number> };
type CombatApi = {
  getState: () => { player: CombatantSnapshot; opponent: CombatantSnapshot; hits: HitEvent[] };
  positionOpponent: (x: number) => void;
  setOpponentBlocking: (blocked: boolean) => void;
  startOpponentAttack: (id: AttackId) => boolean;
  setHitboxVisualization: (enabled: boolean) => void;
};
const characterIds = ['spoontail', 'kettleronin'] as const;
const attackIds: AttackId[] = ['light-punch', 'heavy-punch', 'light-kick', 'heavy-kick', 'special'];

export class FightingScene extends Phaser.Scene {
  private player!: Combatant;
  private opponent!: Combatant;
  private playerSprite!: Phaser.GameObjects.Sprite;
  private opponentSprite!: Phaser.GameObjects.Sprite;
  private controller!: PlayerController;
  private stateText!: Phaser.GameObjects.Text;
  private healthText!: Phaser.GameObjects.Text;
  private debugGraphics!: Phaser.GameObjects.Graphics;
  private readonly combatEngine = new CombatEngine();
  private showHitboxes = false;
  private lastHits: HitEvent[] = [];
  private readonly scaleFactor = 2.15;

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
    const bounds = { minX: 96, maxX: width - 96, groundY };
    const movement = { ...bounds, moveSpeed: 320, jumpVelocity: -760, gravity: 1900 };
    const playerFighter = new FighterModel('spoontail', 'SpoonTail', width * 0.34, movement);
    const opponentFighter = new FighterModel('kettleronin', 'KettleRonin', width * 0.68, movement);
    playerFighter.faceToward(opponentFighter.x);
    opponentFighter.faceToward(playerFighter.x);
    this.player = new Combatant(playerFighter);
    this.opponent = new Combatant(opponentFighter);

    for (const character of characterIds) registerCharacterAnimations(this, character, loadCharacterMetadata(this, character));
    this.playerSprite = this.add.sprite(playerFighter.x, groundY, this.initialTexture('spoontail')).setOrigin(0.5, 1).setScale(this.scaleFactor);
    this.opponentSprite = this.add.sprite(opponentFighter.x, groundY, this.initialTexture('kettleronin')).setOrigin(0.5, 1).setScale(this.scaleFactor);
    this.add.rectangle(width / 2, 91, width, 152, 0x111827, 0.78);
    this.add.text(width / 2, 31, 'JUNG MANCH — COMBAT PRACTICE', { color: '#f9fafb', fontSize: '29px', fontStyle: 'bold' }).setOrigin(0.5);
    this.healthText = this.add.text(width / 2, 69, '', { color: '#fef3c7', fontSize: '21px', fontStyle: 'bold' }).setOrigin(0.5);
    this.stateText = this.add.text(width / 2, 104, '', { color: '#bfdbfe', fontSize: '17px' }).setOrigin(0.5);
    this.add.text(playerFighter.x, groundY + 18, 'PLAYER 1', { color: '#fff7ed', fontSize: '16px', fontStyle: 'bold', stroke: '#111827', strokeThickness: 4 }).setOrigin(0.5);
    this.add.text(opponentFighter.x, groundY + 18, 'TRAINING TARGET', { color: '#fff7ed', fontSize: '16px', fontStyle: 'bold', stroke: '#111827', strokeThickness: 4 }).setOrigin(0.5);
    this.add.text(width / 2, height - 49, 'A / D MOVE   W JUMP   S CROUCH   L BLOCK   H HITBOXES', { color: '#fff', fontSize: '17px', fontStyle: 'bold', stroke: '#111827', strokeThickness: 4 }).setOrigin(0.5);
    this.add.text(width / 2, height - 22, 'J LIGHT PUNCH   K HEAVY PUNCH   U LIGHT KICK   I HEAVY KICK   O SPECIAL', { color: '#fff', fontSize: '16px', fontStyle: 'bold', stroke: '#111827', strokeThickness: 4 }).setOrigin(0.5);

    this.debugGraphics = this.add.graphics().setDepth(10);
    this.controller = new PlayerController(this);
    const api: CombatApi = {
      getState: () => ({ player: this.snapshot(this.player), opponent: this.snapshot(this.opponent), hits: this.lastHits }),
      positionOpponent: (x) => {
        this.opponent.fighter.setPosition(x);
        this.player.fighter.faceToward(x);
        this.opponent.fighter.faceToward(this.player.fighter.x);
      },
      setOpponentBlocking: (blocked) => this.opponent.setBlocking(blocked),
      startOpponentAttack: (id) => this.opponent.startAttack(id),
      setHitboxVisualization: (enabled) => { this.showHitboxes = enabled; }
    };
    Object.assign(window, { __jungManchCombat: api });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => delete (window as Window & { __jungManchCombat?: CombatApi }).__jungManchCombat);
    this.game.canvas.dataset.fightingEnvironmentReady = 'true';
    this.game.canvas.dataset.playerRendered = 'true';
    this.game.canvas.dataset.opponentRendered = 'true';
    this.updateHudAndInstrumentation();
  }

  public override update(_time: number, delta: number): void {
    const input = this.controller.read();
    if (input.toggleHitboxes) this.showHitboxes = !this.showHitboxes;
    this.player.setBlocking(input.blockHeld);
    if (input.attackPressed) this.player.startAttack(input.attackPressed);
    this.player.fighter.faceToward(this.opponent.fighter.x);
    this.opponent.fighter.faceToward(this.player.fighter.x);
    this.player.fighter.update(input, delta / 1000);
    const frameHits = this.combatEngine.updatePair(this.player, this.opponent, delta / 1000);
    if (frameHits.length > 0) this.lastHits.push(...frameHits);

    this.syncSprite(this.playerSprite, this.player, 'spoontail');
    this.syncSprite(this.opponentSprite, this.opponent, 'kettleronin');
    this.drawHitboxes();
    this.updateHudAndInstrumentation();
  }

  private syncSprite(sprite: Phaser.GameObjects.Sprite, combatant: Combatant, characterId: string): void {
    sprite.setPosition(combatant.fighter.x, combatant.fighter.y).setFlipX(combatant.fighter.facing === 'left');
    playFighterAnimation(sprite, characterId, combatant.fighter.state, combatant.attackDefinition?.animation);
  }

  private drawHitboxes(): void {
    this.debugGraphics.clear();
    if (!this.showHitboxes) return;
    this.debugGraphics.lineStyle(3, 0xff3b30, 1);
    for (const combatant of [this.player, this.opponent]) {
      const box = combatant.activeHitbox;
      if (box) this.debugGraphics.strokeRect(box.x, box.y, box.width, box.height);
    }
  }

  private updateHudAndInstrumentation(): void {
    this.healthText.setText(`SpoonTail  ${this.player.health} / 100                         KettleRonin  ${this.opponent.health} / 100`);
    this.stateText.setText(`P1 ${this.player.state.toUpperCase()} • ${this.player.fighter.facing} • ${this.player.fighter.grounded ? 'grounded' : 'airborne'}     |     TARGET ${this.opponent.state.toUpperCase()}${this.showHitboxes ? ' • HITBOXES ON' : ''}`);
    const canvas = this.game.canvas;
    canvas.dataset.playerState = this.player.state;
    canvas.dataset.playerFacing = this.player.fighter.facing;
    canvas.dataset.playerGrounded = String(this.player.fighter.grounded);
    canvas.dataset.playerX = String(Math.round(this.player.fighter.x));
    canvas.dataset.opponentX = String(Math.round(this.opponent.fighter.x));
    canvas.dataset.playerHealth = String(this.player.health);
    canvas.dataset.opponentState = this.opponent.state;
    canvas.dataset.opponentHealth = String(this.opponent.health);
    canvas.dataset.playerAttack = this.player.currentAttack ?? '';
    canvas.dataset.playerAttackPhase = this.player.attackPhase ?? '';
    canvas.dataset.playerAnimation = this.playerSprite?.anims.currentAnim?.key ?? 'none';
    canvas.dataset.opponentAnimation = this.opponentSprite?.anims.currentAnim?.key ?? 'none';
    canvas.dataset.hitboxesVisible = String(this.showHitboxes);
    canvas.dataset.lastDamage = String(this.lastHits.at(-1)?.damage ?? 0);
  }

  private snapshot(combatant: Combatant): CombatantSnapshot {
    return {
      fighter: combatant.fighter.snapshot(),
      health: combatant.health,
      state: combatant.state,
      attack: combatant.currentAttack,
      phase: combatant.attackPhase,
      cooldowns: Object.fromEntries(attackIds.map((id) => [id, combatant.cooldownRemaining(id)])) as Record<AttackId, number>
    };
  }

  private initialTexture(characterId: string): string {
    const idleKey = `${characterId}-idle`;
    return this.anims.exists(idleKey) ? `${characterId}-frame-frames/idle-00.png` : `${characterId}-fallback-idle`;
  }
}
