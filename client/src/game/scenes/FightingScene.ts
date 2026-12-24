import Phaser from 'phaser';
import { FighterModel, type MovementState } from '../fighter/FighterModel';
import { loadCharacterMetadata, playMovementAnimation, registerCharacterAnimations } from '../fighter/CharacterAnimations';
import { PlayerController } from '../input/PlayerController';

type MovementApi = { getPlayer: () => ReturnType<FighterModel['snapshot']> };
const characterIds = ['spoontail', 'kettleronin'] as const;

export class FightingScene extends Phaser.Scene {
  private player!: FighterModel;
  private opponent!: FighterModel;
  private playerSprite!: Phaser.GameObjects.Sprite;
  private opponentSprite!: Phaser.GameObjects.Sprite;
  private controller!: PlayerController;
  private stateText!: Phaser.GameObjects.Text;
  private readonly scaleFactor = 2.15;

  public constructor() {
    super('FightingScene');
  }

  public preload(): void {
    this.load.image('dojo-arena', '/assets/arenas/dojo-arena.png');
    for (const character of characterIds) this.load.image(`${character}-fallback-idle`, `/assets/characters/${character}/frames/idle-00.png`);
    this.load.on(Phaser.Loader.Events.FILE_COMPLETE, (key: string, type: string, data: unknown) => {
      if (type !== 'json' || !key.startsWith('animations-')) return;
      const metadata = data as { animations?: Array<{ frames?: Array<{ file: string }> }> };
      const character = key.slice('animations-'.length);
      for (const frame of metadata.animations?.flatMap((animation) => animation.frames ?? []) ?? []) {
        const textureKey = `${character}-frame-${frame.file}`;
        this.load.image(textureKey, `/assets/characters/${character}/${frame.file}`);
      }
    });
    for (const character of characterIds) {
      this.load.json(`animations-${character}`, `/assets/characters/${character}/animations.json`);
    }
  }

  public create(): void {
    const { width, height } = this.scale;
    const arena = this.add.image(width / 2, height / 2, 'dojo-arena');
    arena.setScale(Math.max(width / arena.width, height / arena.height));

    const groundY = 590;
    const boundaries = { minX: 96, maxX: width - 96, groundY };
    this.player = new FighterModel('spoontail', 'SpoonTail', width * 0.34, { ...boundaries, moveSpeed: 320, jumpVelocity: -760, gravity: 1900 });
    this.opponent = new FighterModel('kettleronin', 'KettleRonin', width * 0.68, { ...boundaries, moveSpeed: 320, jumpVelocity: -760, gravity: 1900 });
    this.player.faceToward(this.opponent.x);
    this.opponent.faceToward(this.player.x);

    for (const character of characterIds) registerCharacterAnimations(this, character, loadCharacterMetadata(this, character));
    this.playerSprite = this.add.sprite(this.player.x, groundY, this.initialTexture('spoontail')).setOrigin(0.5, 1).setScale(this.scaleFactor);
    this.opponentSprite = this.add.sprite(this.opponent.x, groundY, this.initialTexture('kettleronin')).setOrigin(0.5, 1).setScale(this.scaleFactor);
    playMovementAnimation(this.playerSprite, 'spoontail', 'idle');
    playMovementAnimation(this.opponentSprite, 'kettleronin', 'idle');

    this.add.rectangle(width / 2, 82, width, 130, 0x111827, 0.78);
    this.add.text(width / 2, 38, 'JUNG MANCH — MOVEMENT PRACTICE', { color: '#f9fafb', fontSize: '30px', fontStyle: 'bold' }).setOrigin(0.5);
    this.stateText = this.add.text(width / 2, 92, '', { color: '#bfdbfe', fontSize: '19px' }).setOrigin(0.5);
    this.add.text(this.player.x, groundY + 18, 'PLAYER 1', { color: '#fff7ed', fontSize: '16px', fontStyle: 'bold', stroke: '#111827', strokeThickness: 4 }).setOrigin(0.5);
    this.add.text(this.opponent.x, groundY + 18, 'TRAINING OPPONENT', { color: '#fff7ed', fontSize: '16px', fontStyle: 'bold', stroke: '#111827', strokeThickness: 4 }).setOrigin(0.5);
    this.add.text(width / 2, height - 34, 'A / D: MOVE     W: JUMP     S: CROUCH', { color: '#f9fafb', fontSize: '19px', fontStyle: 'bold', stroke: '#111827', strokeThickness: 4 }).setOrigin(0.5);

    this.controller = new PlayerController(this);
    const api: MovementApi = { getPlayer: () => this.player.snapshot() };
    Object.assign(window, { __jungManchMovement: api });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      delete (window as Window & { __jungManchMovement?: MovementApi }).__jungManchMovement;
    });
    this.game.canvas.dataset.fightingEnvironmentReady = 'true';
    this.game.canvas.dataset.playerRendered = 'true';
    this.game.canvas.dataset.opponentRendered = 'true';
    this.updateDebugAttributes();
  }

  public override update(_time: number, delta: number): void {
    this.player.update(this.controller.read(), delta / 1000);
    this.player.faceToward(this.opponent.x);
    this.syncSprite(this.playerSprite, this.player, 'spoontail');
    this.syncSprite(this.opponentSprite, this.opponent, 'kettleronin');
    this.stateText.setText(`SpoonTail  •  ${this.player.state.toUpperCase()}  •  facing ${this.player.facing}  •  ${this.player.grounded ? 'grounded' : 'airborne'}     |     KettleRonin  •  STATIONARY`);
    this.updateDebugAttributes();
  }

  private syncSprite(sprite: Phaser.GameObjects.Sprite, fighter: FighterModel, characterId: string): void {
    sprite.setPosition(fighter.x, fighter.y);
    sprite.setFlipX(fighter.facing === 'left');
    playMovementAnimation(sprite, characterId, fighter.state as MovementState);
  }

  private updateDebugAttributes(): void {
    const canvas = this.game.canvas;
    canvas.dataset.playerState = this.player.state;
    canvas.dataset.playerFacing = this.player.facing;
    canvas.dataset.playerGrounded = String(this.player.grounded);
    canvas.dataset.playerX = String(Math.round(this.player.x));
    canvas.dataset.opponentX = String(Math.round(this.opponent.x));
    canvas.dataset.playerAnimation = this.playerSprite?.anims.currentAnim?.key ?? 'none';
  }

  private initialTexture(characterId: string): string {
    const idleKey = `${characterId}-idle`;
    return this.anims.exists(idleKey) ? `${characterId}-frame-frames/idle-00.png` : `${characterId}-fallback-idle`;
  }
}
