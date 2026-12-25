import Phaser from 'phaser';
import type { MovementInput } from '../fighter/FighterModel';
import type { AttackId } from '../combat/AttackDefinitions';
import { PLAYER_1_MAPPING } from './ControllerMappings';
export { PLAYER_1_MAPPING, PLAYER_2_MAPPING } from './ControllerMappings';
import type { ControllerMapping } from './ControllerMappings';

export type GameMode = 'SINGLE_PLAYER' | 'LOCAL_TWO_PLAYER' | 'ONLINE_TWO_PLAYER';
export interface PlayerInput extends MovementInput {
  attackPressed: AttackId | null;
  blockHeld: boolean;
  toggleHitboxes: boolean;
  startMatchPressed: boolean;
  escapePressed: boolean;
  pausePressed: boolean;
  selectedMode: GameMode | null;
}

type BoundKeys = { left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key; jump: Phaser.Input.Keyboard.Key; crouch: Phaser.Input.Keyboard.Key; block: Phaser.Input.Keyboard.Key };

/** Configurable keyboard controller; both players emit the same input shape. */
export class PlayerController {
  private readonly keys: BoundKeys;
  private pendingAttack: AttackId | null = null;
  private pendingHitboxToggle = false;
  private pendingStart = false;
  private pendingEscape = false;
  private pendingPause = false;
  private pendingMode: GameMode | null = null;
  private hitboxKeyLatched = false;
  private blockKeyHeld = false;
  private readonly handleWindowBlur = (): void => this.releaseAll();
  private readonly handleNativeKeyDown = (event: KeyboardEvent): void => {
    if (this.isPlayerOne && event.code === 'KeyP' && !event.repeat) this.pendingPause = true;
    if (this.isPlayerOne && (event.code === 'KeyH' || event.key.toLowerCase() === 'h')) this.queueHitboxToggle();
    if (this.mapping.blockEventCode && event.code === this.mapping.blockEventCode) this.blockKeyHeld = true;
  };
  private readonly handleNativeKeyUp = (event: KeyboardEvent): void => {
    if (event.code === 'KeyH' || event.key.toLowerCase() === 'h') this.hitboxKeyLatched = false;
    if (this.mapping.blockEventCode && event.code === this.mapping.blockEventCode) this.blockKeyHeld = false;
  };

  public constructor(private readonly scene: Phaser.Scene, private readonly mapping: ControllerMapping = PLAYER_1_MAPPING, private readonly isPlayerOne = true) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input is unavailable');
    this.keys = {
      left: keyboard.addKey(mapping.left), right: keyboard.addKey(mapping.right),
      jump: keyboard.addKey(mapping.jump), crouch: keyboard.addKey(mapping.crouch), block: keyboard.addKey(mapping.block)
    };
    keyboard.on('keydown', this.handleKeyDown, this);
    if (isPlayerOne) {
      keyboard.on('keydown-H', this.handleHitboxToggle, this);
      keyboard.on('keyup-H', this.handleHitboxKeyUp, this);
    }
    window.addEventListener('keydown', this.handleNativeKeyDown);
    window.addEventListener('keyup', this.handleNativeKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    scene.game.events.on(Phaser.Core.Events.BLUR, this.releaseAll, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.game.events.off(Phaser.Core.Events.BLUR, this.releaseAll, this);
      keyboard.off('keydown', this.handleKeyDown, this);
      keyboard.off('keydown-H', this.handleHitboxToggle, this);
      keyboard.off('keyup-H', this.handleHitboxKeyUp, this);
      window.removeEventListener('keydown', this.handleNativeKeyDown);
      window.removeEventListener('keyup', this.handleNativeKeyUp);
      window.removeEventListener('blur', this.handleWindowBlur);
      Object.values(this.keys).forEach((key) => keyboard.removeKey(key));
    });
  }

  public read(): PlayerInput {
    const left = this.keys.left.isDown;
    const right = this.keys.right.isDown;
    const result: PlayerInput = {
      horizontal: left === right ? 0 : left ? -1 : 1,
      jumpPressed: Phaser.Input.Keyboard.JustDown(this.keys.jump),
      crouchHeld: this.keys.crouch.isDown,
      attackPressed: this.pendingAttack,
      blockHeld: this.mapping.blockEventCode ? this.blockKeyHeld : this.keys.block.isDown,
      toggleHitboxes: this.pendingHitboxToggle,
      startMatchPressed: this.pendingStart,
      escapePressed: this.pendingEscape,
      pausePressed: this.pendingPause,
      selectedMode: this.pendingMode
    };
    this.pendingAttack = null;
    this.pendingHitboxToggle = false;
    this.pendingStart = false;
    this.pendingEscape = false;
    this.pendingPause = false;
    this.pendingMode = null;
    return result;
  }

  public releaseInputs(): void { this.releaseAll(); }

  private handleKeyDown(event: KeyboardEvent): void {
    if (event.repeat) return;
    this.pendingAttack ??= this.mapping.attacks[event.code] ?? null;
    if (!this.isPlayerOne) return;
    if (event.code === 'KeyH' || event.key.toLowerCase() === 'h') this.queueHitboxToggle();
    if (event.code === 'Enter') this.pendingStart = true;
    if (event.code === 'Escape') this.pendingEscape = true;
    if (event.code === 'Digit1') this.pendingMode = 'SINGLE_PLAYER';
    if (event.code === 'Digit2') this.pendingMode = 'LOCAL_TWO_PLAYER';
    if (event.code === 'Digit3') this.pendingMode = 'ONLINE_TWO_PLAYER';
  }

  private handleHitboxToggle(): void { this.queueHitboxToggle(); }
  private handleHitboxKeyUp(): void { this.hitboxKeyLatched = false; }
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
    this.pendingPause = false;
    this.pendingMode = null;
    this.hitboxKeyLatched = false;
    this.blockKeyHeld = false;
  }
}
