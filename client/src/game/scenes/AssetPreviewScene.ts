import Phaser from 'phaser';

type AnimationDefinition = {
  id: string;
  frameRate: number;
  loop: boolean;
  frameCount: number;
};

type PreviewApi = {
  nextAnimation: () => void;
  previousAnimation: () => void;
  toggleCharacter: () => void;
  togglePause: () => void;
};

const characters = ['spoontail', 'kettleronin'] as const;
const animations: AnimationDefinition[] = [
  { id: 'idle', frameRate: 6, loop: true, frameCount: 4 },
  { id: 'walk', frameRate: 10, loop: true, frameCount: 6 },
  { id: 'jump', frameRate: 8, loop: false, frameCount: 4 },
  { id: 'crouch', frameRate: 6, loop: true, frameCount: 2 },
  { id: 'block', frameRate: 8, loop: true, frameCount: 3 },
  { id: 'light-punch', frameRate: 12, loop: false, frameCount: 3 },
  { id: 'heavy-punch', frameRate: 12, loop: false, frameCount: 4 },
  { id: 'light-kick', frameRate: 12, loop: false, frameCount: 3 },
  { id: 'heavy-kick', frameRate: 12, loop: false, frameCount: 4 },
  { id: 'hit', frameRate: 10, loop: false, frameCount: 3 },
  { id: 'special', frameRate: 10, loop: false, frameCount: 4 },
  { id: 'victory', frameRate: 6, loop: true, frameCount: 4 },
  { id: 'defeat', frameRate: 6, loop: false, frameCount: 4 }
];

export class AssetPreviewScene extends Phaser.Scene {
  private animationIndex = 0;
  private characterIndex = 0;
  private leftSprite?: Phaser.GameObjects.Sprite;
  private rightSprite?: Phaser.GameObjects.Sprite;
  private statusText?: Phaser.GameObjects.Text;
  private paused = false;

  public constructor() {
    super('AssetPreviewScene');
  }

  public preload(): void {
    this.load.image('dojo-arena', '/assets/arenas/dojo-arena.png');
    for (const character of characters) {
      for (const animation of animations) {
        for (let frame = 0; frame < animation.frameCount; frame += 1) {
          this.load.image(`${character}-${animation.id}-${frame}`, `/assets/characters/${character}/frames/${animation.id}-${String(frame).padStart(2, '0')}.png`);
        }
      }
    }
  }

  public create(): void {
    const { width, height } = this.scale;
    const arena = this.add.image(width / 2, height / 2, 'dojo-arena');
    const arenaScale = Math.max(width / arena.width, height / arena.height);
    arena.setScale(arenaScale);

    this.add.rectangle(width / 2, 80, width, 120, 0x111827, 0.78);
    this.add.text(width / 2, 42, 'JUNG MANCH — ASSET PREVIEW', { color: '#f9fafb', fontSize: '30px', fontStyle: 'bold' }).setOrigin(0.5);
    this.statusText = this.add.text(width / 2, 92, '', { color: '#bfdbfe', fontSize: '20px' }).setOrigin(0.5);

    this.leftSprite = this.add.sprite(width * 0.34, height * 0.82, 'spoontail-idle-0').setOrigin(0.5, 1).setScale(2.2);
    this.rightSprite = this.add.sprite(width * 0.66, height * 0.82, 'kettleronin-idle-0').setOrigin(0.5, 1).setScale(2.2);
    this.add.text(width / 2, height - 42, 'A / D: animation   •   C: focus character   •   SPACE: pause/resume', { color: '#e5e7eb', fontSize: '18px' }).setOrigin(0.5);

    const previewApi: PreviewApi = {
      nextAnimation: () => this.changeAnimation(1),
      previousAnimation: () => this.changeAnimation(-1),
      toggleCharacter: () => this.toggleCharacter(),
      togglePause: () => this.togglePause()
    };
    Object.assign(window, { __jungManchPreview: previewApi });
    this.input.keyboard?.on('keydown-A', previewApi.previousAnimation);
    this.input.keyboard?.on('keydown-D', previewApi.nextAnimation);
    this.input.keyboard?.on('keydown-C', previewApi.toggleCharacter);
    this.input.keyboard?.on('keydown-SPACE', previewApi.togglePause);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.removeAllListeners();
      delete (window as Window & { __jungManchPreview?: PreviewApi }).__jungManchPreview;
    });
    this.game.canvas.dataset.assetPreviewReady = 'true';
    this.updatePreview();
  }

  private changeAnimation(direction: number): void {
    this.animationIndex = (this.animationIndex + direction + animations.length) % animations.length;
    this.updatePreview();
  }

  private toggleCharacter(): void {
    this.characterIndex = (this.characterIndex + 1) % characters.length;
    this.updatePreview();
  }

  private togglePause(): void {
    this.paused = !this.paused;
    this.updatePreview();
  }

  private updatePreview(): void {
    const animation = animations[this.animationIndex]!;
    for (const character of characters) {
      const key = `${character}-${animation.id}-${this.paused ? 0 : 0}`;
      const sprite = character === 'spoontail' ? this.leftSprite : this.rightSprite;
      sprite?.setTexture(key);
      if (sprite) {
        const focused = (character === 'spoontail' && this.characterIndex === 0) || (character === 'kettleronin' && this.characterIndex === 1);
        sprite.setScale(focused ? 2.45 : 2.2);
        const frames = Array.from({ length: animation.frameCount }, (_, index) => ({ key: `${character}-${animation.id}-${index}` }));
        const animationKey = `preview-${character}-${animation.id}`;
        if (!this.anims.exists(animationKey)) this.anims.create({ key: animationKey, frames, frameRate: animation.frameRate, repeat: animation.loop ? -1 : 0 });
        sprite.play(animationKey);
        if (this.paused) sprite.anims.pause();
        else sprite.anims.resume();
      }
    }
    this.statusText?.setText(`${animation.id.toUpperCase()}  •  ${this.characterIndex === 0 ? 'SpoonTail focus' : 'KettleRonin focus'}  •  ${this.paused ? 'paused' : 'playing'}`);
    this.game.canvas.dataset.previewAnimation = animation.id;
    this.game.canvas.dataset.previewFocus = characters[this.characterIndex];
    this.game.canvas.dataset.previewPaused = String(this.paused);
  }
}
