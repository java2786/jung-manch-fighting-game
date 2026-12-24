import Phaser from 'phaser';
import type { MovementInput } from '../fighter/FighterModel';

export class PlayerController {
  private readonly keys: Record<'left' | 'right' | 'jump' | 'crouch', Phaser.Input.Keyboard.Key>;

  public constructor(scene: Phaser.Scene) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input is unavailable');
    this.keys = keyboard.addKeys({ left: 'A', right: 'D', jump: 'W', crouch: 'S' }) as typeof this.keys;
    scene.game.events.on(Phaser.Core.Events.BLUR, this.releaseAll, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.game.events.off(Phaser.Core.Events.BLUR, this.releaseAll, this);
      keyboard.removeKey(this.keys.left);
      keyboard.removeKey(this.keys.right);
      keyboard.removeKey(this.keys.jump);
      keyboard.removeKey(this.keys.crouch);
    });
  }

  public read(): MovementInput {
    const left = this.keys.left.isDown;
    const right = this.keys.right.isDown;
    return {
      horizontal: left === right ? 0 : left ? -1 : 1,
      jumpPressed: Phaser.Input.Keyboard.JustDown(this.keys.jump),
      crouchHeld: this.keys.crouch.isDown
    };
  }

  private releaseAll(): void {
    Object.values(this.keys).forEach((key) => key.reset());
  }
}
