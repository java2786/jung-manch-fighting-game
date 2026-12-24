import Phaser from 'phaser';
import type { MovementInput } from '../fighter/FighterModel';
import type { AttackId } from '../combat/AttackDefinitions';

export interface PlayerInput extends MovementInput {
  attackPressed: AttackId | null;
  blockHeld: boolean;
  toggleHitboxes: boolean;
  startMatchPressed: boolean;
  escapePressed: boolean;
}

export class PlayerController {
  private readonly keys: Record<'left' | 'right' | 'jump' | 'crouch' | 'lightPunch' | 'heavyPunch' | 'lightKick' | 'heavyKick' | 'special' | 'block' | 'hitboxes', Phaser.Input.Keyboard.Key>;
  private pendingAttack: AttackId | null = null;
  private pendingHitboxToggle = false;
  private pendingStart = false;
  private pendingEscape = false;
  private hitboxKeyLatched = false;
  private readonly handleNativeKeyDown = (event: KeyboardEvent): void => {
    if (event.code === 'KeyH' || event.key.toLowerCase() === 'h') this.queueHitboxToggle();
  };
  private readonly handleNativeKeyUp = (event: KeyboardEvent): void => {
    if (event.code === 'KeyH' || event.key.toLowerCase() === 'h') this.hitboxKeyLatched = false;
  };

  public constructor(scene: Phaser.Scene) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input is unavailable');
    this.keys = keyboard.addKeys({ left: 'A', right: 'D', jump: 'W', crouch: 'S', lightPunch: 'J', heavyPunch: 'K', lightKick: 'U', heavyKick: 'I', special: 'O', block: 'L', hitboxes: 'H' }) as typeof this.keys;
    keyboard.on('keydown', this.handleKeyDown, this);
    keyboard.on('keydown-H', this.handleHitboxToggle, this);
    keyboard.on('keyup-H', this.handleHitboxKeyUp, this);
    window.addEventListener('keydown', this.handleNativeKeyDown);
    window.addEventListener('keyup', this.handleNativeKeyUp);
    scene.game.events.on(Phaser.Core.Events.BLUR, this.releaseAll, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.game.events.off(Phaser.Core.Events.BLUR, this.releaseAll, this);
      keyboard.off('keydown', this.handleKeyDown, this);
      keyboard.off('keydown-H', this.handleHitboxToggle, this);
      keyboard.off('keyup-H', this.handleHitboxKeyUp, this);
      window.removeEventListener('keydown', this.handleNativeKeyDown);
      window.removeEventListener('keyup', this.handleNativeKeyUp);
      keyboard.removeKey(this.keys.left);
      keyboard.removeKey(this.keys.right);
      keyboard.removeKey(this.keys.jump);
      keyboard.removeKey(this.keys.crouch);
      keyboard.removeKey(this.keys.lightPunch);
      keyboard.removeKey(this.keys.heavyPunch);
      keyboard.removeKey(this.keys.lightKick);
      keyboard.removeKey(this.keys.heavyKick);
      keyboard.removeKey(this.keys.special);
      keyboard.removeKey(this.keys.block);
      keyboard.removeKey(this.keys.hitboxes);
    });
  }

  public read(): PlayerInput {
    const left = this.keys.left.isDown;
    const right = this.keys.right.isDown;
    const attackPressed = this.pendingAttack;
    const toggleHitboxes = this.pendingHitboxToggle;
    const startMatchPressed = this.pendingStart;
    const escapePressed = this.pendingEscape;
    this.pendingAttack = null;
    this.pendingHitboxToggle = false;
    this.pendingStart = false;
    this.pendingEscape = false;
    return {
      horizontal: left === right ? 0 : left ? -1 : 1,
      jumpPressed: Phaser.Input.Keyboard.JustDown(this.keys.jump),
      crouchHeld: this.keys.crouch.isDown,
      attackPressed,
      blockHeld: this.keys.block.isDown,
      toggleHitboxes,
      startMatchPressed,
      escapePressed
    };
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (event.repeat) return;
    const attacks: Record<string, AttackId> = {
      KeyJ: 'light-punch', KeyK: 'heavy-punch', KeyU: 'light-kick', KeyI: 'heavy-kick', KeyO: 'special'
    };
    this.pendingAttack ??= attacks[event.code] ?? null;
    if (event.code === 'KeyH' || event.key.toLowerCase() === 'h') this.queueHitboxToggle();
    if (event.code === 'Enter') this.pendingStart = true;
    if (event.code === 'Escape') this.pendingEscape = true;
  }

  private handleHitboxToggle(): void {
    this.queueHitboxToggle();
  }

  private handleHitboxKeyUp(): void {
    this.hitboxKeyLatched = false;
  }

  private queueHitboxToggle(): void {
    if (this.hitboxKeyLatched) return;
    this.hitboxKeyLatched = true;
    this.pendingHitboxToggle = true;
  }

  private releaseAll(): void {
    Object.values(this.keys).forEach((key) => key.reset());
    this.pendingAttack = null;
    this.pendingHitboxToggle = false;
    this.pendingStart = false;
    this.pendingEscape = false;
    this.hitboxKeyLatched = false;
  }
}
