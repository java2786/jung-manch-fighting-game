import type { PlayerInput } from './PlayerController';
import type { AttackId } from '../combat/AttackDefinitions';

export type GamepadSnapshot = Pick<Gamepad, 'index' | 'id' | 'connected' | 'mapping' | 'axes' | 'buttons'>;
export type GamepadDevice = { index: number; id: string; label: string; standardMapping: boolean };
export type GamepadProvider = () => readonly (GamepadSnapshot | null)[];

export const GAMEPAD_DEAD_ZONE = 0.2;
const ATTACK_BUTTONS: Readonly<Record<number, AttackId>> = {
  2: 'light-punch', 3: 'heavy-punch', 4: 'light-kick', 5: 'heavy-kick', 7: 'special'
};

function browserGamepads(): readonly (GamepadSnapshot | null)[] {
  return typeof navigator.getGamepads === 'function' ? Array.from(navigator.getGamepads()) : [];
}

export function connectedGamepads(gamepads: readonly (GamepadSnapshot | null)[]): GamepadDevice[] {
  return gamepads.filter((gamepad): gamepad is GamepadSnapshot => Boolean(gamepad?.connected)).map((gamepad) => ({
    index: gamepad.index,
    id: gamepad.id,
    label: `${gamepad.id || 'Gamepad'} (${gamepad.index + 1})`,
    standardMapping: gamepad.mapping === 'standard'
  }));
}

/** Converts the standard Xbox/browser Gamepad mapping into the same input contract as PlayerController. */
export class GamepadInputAdapter {
  private controllerIndex: number | null = null;
  private previousButtons: boolean[] = [];
  private focused = typeof document === 'undefined' || document.hasFocus();
  private readonly provider: GamepadProvider;
  private readonly eventTarget: EventTarget | null;
  private readonly handleConnect = (event: Event): void => {
    const gamepad = (event as GamepadEvent).gamepad;
    if (this.controllerIndex === null || gamepad.index === this.controllerIndex) {
      this.controllerIndex = gamepad.index;
      this.previousButtons = [];
    }
    this.onDevicesChanged(this.devices);
  };
  private readonly handleDisconnect = (event: Event): void => {
    const gamepad = (event as GamepadEvent).gamepad;
    if (gamepad.index === this.controllerIndex) this.releaseAll();
    this.onDevicesChanged(this.devices);
  };
  private readonly handleBlur = (): void => { this.focused = false; this.releaseAll(); };
  private readonly handleFocus = (): void => { this.focused = true; this.previousButtons = []; };

  public constructor(private readonly onDevicesChanged: (devices: GamepadDevice[]) => void = () => undefined, provider: GamepadProvider = browserGamepads, private readonly deadZone = GAMEPAD_DEAD_ZONE, eventTarget: EventTarget | null = typeof window === 'undefined' ? null : window) {
    this.provider = provider;
    this.eventTarget = eventTarget;
    this.controllerIndex = connectedGamepads(provider())[0]?.index ?? null;
    this.eventTarget?.addEventListener('gamepadconnected', this.handleConnect);
    this.eventTarget?.addEventListener('gamepaddisconnected', this.handleDisconnect);
    this.eventTarget?.addEventListener('blur', this.handleBlur);
    this.eventTarget?.addEventListener('focus', this.handleFocus);
  }

  public get devices(): GamepadDevice[] { return connectedGamepads(this.provider()); }
  public get selectedIndex(): number | null { return this.controllerIndex; }
  public get isConnected(): boolean { return this.findGamepad() !== null; }
  public get isUsable(): boolean { return this.findGamepad()?.mapping === 'standard'; }

  public select(index: number): boolean {
    const device = this.devices.find((candidate) => candidate.index === index);
    if (!device) return false;
    this.controllerIndex = device.index;
    this.previousButtons = [];
    return true;
  }

  public read(isPlayerOne = false): PlayerInput {
    const empty = (): PlayerInput => ({ horizontal: 0, jumpPressed: false, crouchHeld: false, attackPressed: null, blockHeld: false, toggleHitboxes: false, startMatchPressed: false, escapePressed: false, pausePressed: false, selectedMode: null });
    const gamepad = this.focused ? this.findGamepad() : null;
    if (!gamepad || gamepad.mapping !== 'standard') { this.releaseAll(); return empty(); }

    const buttonDown = (index: number): boolean => {
      const button = gamepad.buttons[index];
      return Boolean(button && (button.pressed || button.value >= 0.5));
    };
    const pressed = (index: number): boolean => {
      const down = buttonDown(index);
      const edge = down && !this.previousButtons[index];
      this.previousButtons[index] = down;
      return edge;
    };
    const down = (index: number): boolean => {
      const state = buttonDown(index);
      this.previousButtons[index] = state;
      return state;
    };
    const dpadLeft = down(14);
    const dpadRight = down(15);
    const axis = gamepad.axes[0] ?? 0;
    const analog = Math.abs(axis) < this.deadZone ? 0 : axis < 0 ? -1 : 1;
    const digital = dpadLeft === dpadRight ? 0 : dpadLeft ? -1 : 1;
    const horizontal = digital === 0 ? analog : digital;
    let attackPressed: AttackId | null = null;
    for (const [indexText, attack] of Object.entries(ATTACK_BUTTONS)) if (pressed(Number(indexText))) attackPressed ??= attack;
    const jumpPressed = pressed(0);
    const startPressed = pressed(9);
    return {
      horizontal,
      jumpPressed,
      crouchHeld: down(1),
      attackPressed,
      blockHeld: down(6),
      toggleHitboxes: false,
      startMatchPressed: isPlayerOne && startPressed,
      escapePressed: isPlayerOne && pressed(8),
      pausePressed: isPlayerOne && startPressed,
      selectedMode: null
    };
  }

  public releaseAll(): void { this.previousButtons = []; }

  public destroy(): void {
    this.eventTarget?.removeEventListener('gamepadconnected', this.handleConnect);
    this.eventTarget?.removeEventListener('gamepaddisconnected', this.handleDisconnect);
    this.eventTarget?.removeEventListener('blur', this.handleBlur);
    this.eventTarget?.removeEventListener('focus', this.handleFocus);
    this.releaseAll();
  }

  private findGamepad(): GamepadSnapshot | null {
    if (this.controllerIndex === null) return null;
    const list = this.provider();
    const selected = list.find((gamepad) => gamepad?.index === this.controllerIndex && gamepad.connected);
    return selected ?? null;
  }
}
