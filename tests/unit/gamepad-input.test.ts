import { describe, expect, it } from 'vitest';
import { connectedGamepads, GamepadInputAdapter, type GamepadSnapshot } from '../../client/src/game/input/GamepadInputAdapter';

function makeGamepad(index = 0): GamepadSnapshot {
  return {
    index, id: `Xbox Controller ${index + 1}`, connected: true, mapping: 'standard',
    axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }))
  };
}

function press(gamepad: GamepadSnapshot, index: number, value = 1): void {
  (gamepad.buttons[index] as { pressed: boolean; value: number }).pressed = value >= 0.5;
  (gamepad.buttons[index] as { pressed: boolean; value: number }).value = value;
}

describe('standard Xbox gamepad input', () => {
  it('lists and selects connected controllers without changing the selected assignment', () => {
    const first = makeGamepad(0);
    const second = makeGamepad(1);
    let gamepads: (GamepadSnapshot | null)[] = [first, second];
    const adapter = new GamepadInputAdapter(() => undefined, () => gamepads, 0.2, new EventTarget());
    expect(connectedGamepads(gamepads).map((device) => device.index)).toEqual([0, 1]);
    expect(adapter.selectedIndex).toBe(0);
    expect(adapter.select(1)).toBe(true);
    expect(adapter.read().horizontal).toBe(0);
    gamepads = [first, { ...second, connected: false }];
    expect(adapter.isConnected).toBe(false);
    expect(adapter.selectedIndex).toBe(1);
    adapter.destroy();
  });

  it('does not guess controls when a browser exposes a nonstandard mapping', () => {
    const gamepad = { ...makeGamepad(), mapping: '' };
    const adapter = new GamepadInputAdapter(undefined, () => [gamepad], 0.2, new EventTarget());
    expect(adapter.devices[0]?.standardMapping).toBe(false);
    expect(adapter.isConnected).toBe(true);
    expect(adapter.isUsable).toBe(false);
    expect(adapter.read()).toMatchObject({ horizontal: 0, jumpPressed: false, attackPressed: null, blockHeld: false });
    adapter.destroy();
  });

  it('handles analog and d-pad movement through one normalized direction and applies a dead zone', () => {
    const gamepad = makeGamepad();
    const adapter = new GamepadInputAdapter(undefined, () => [gamepad], 0.25, new EventTarget());
    gamepad.axes[0] = 0.24;
    expect(adapter.read().horizontal).toBe(0);
    gamepad.axes[0] = 0.8;
    expect(adapter.read().horizontal).toBe(1);
    gamepad.axes[0] = 0;
    press(gamepad, 14);
    expect(adapter.read().horizontal).toBe(-1);
    press(gamepad, 15);
    expect(adapter.read().horizontal).toBe(0);
    adapter.destroy();
  });

  it('maps jump, crouch, attacks and block with edge and held semantics', () => {
    const gamepad = makeGamepad();
    const adapter = new GamepadInputAdapter(undefined, () => [gamepad], 0.2, new EventTarget());
    press(gamepad, 0);
    press(gamepad, 1);
    press(gamepad, 2);
    press(gamepad, 4);
    press(gamepad, 6);
    let input = adapter.read();
    expect(input).toMatchObject({ jumpPressed: true, crouchHeld: true, attackPressed: 'light-punch', blockHeld: true });
    input = adapter.read();
    expect(input).toMatchObject({ jumpPressed: false, attackPressed: null, crouchHeld: true, blockHeld: true });
    press(gamepad, 0, 0);
    press(gamepad, 2, 0);
    press(gamepad, 4, 0);
    press(gamepad, 6, 0);
    adapter.read();
    press(gamepad, 3);
    press(gamepad, 5);
    press(gamepad, 7);
    expect(adapter.read().attackPressed).toBe('heavy-punch');
    adapter.destroy();
  });

  it('preserves simultaneous jump and d-pad direction for diagonal movement', () => {
    const gamepad = makeGamepad();
    const adapter = new GamepadInputAdapter(undefined, () => [gamepad], 0.2, new EventTarget());
    press(gamepad, 0);
    press(gamepad, 15);
    expect(adapter.read()).toMatchObject({ horizontal: 1, jumpPressed: true });
    adapter.destroy();
  });

  it.each([[3, 'heavy-punch'], [4, 'light-kick'], [5, 'heavy-kick'], [7, 'special']] as const)('maps Xbox button %s to %s', (buttonIndex, attackId) => {
    const gamepad = makeGamepad();
    const adapter = new GamepadInputAdapter(undefined, () => [gamepad], 0.2, new EventTarget());
    press(gamepad, buttonIndex);
    expect(adapter.read().attackPressed).toBe(attackId);
    adapter.destroy();
  });

  it('releases held input on disconnect and focus loss, then resumes the same controller index', () => {
    const target = new EventTarget();
    const gamepad = makeGamepad();
    let gamepads: (GamepadSnapshot | null)[] = [gamepad];
    const adapter = new GamepadInputAdapter(undefined, () => gamepads, 0.2, target);
    gamepad.axes[0] = -0.8;
    press(gamepad, 6);
    expect(adapter.read()).toMatchObject({ horizontal: -1, blockHeld: true });
    const disconnect = Object.assign(new Event('gamepaddisconnected'), { gamepad });
    gamepads = [null];
    target.dispatchEvent(disconnect);
    expect(adapter.read()).toMatchObject({ horizontal: 0, blockHeld: false });
    gamepads = [makeGamepad()];
    target.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: gamepads[0] }));
    expect(adapter.isConnected).toBe(true);
    target.dispatchEvent(new Event('blur'));
    expect(adapter.read().horizontal).toBe(0);
    target.dispatchEvent(new Event('focus'));
    expect(adapter.read().horizontal).toBe(0);
    adapter.destroy();
  });
});
