import type { AttackId } from '../combat/AttackDefinitions';

export interface ControllerMapping {
  left: number;
  right: number;
  jump: number;
  crouch: number;
  block: number;
  blockEventCode?: string;
  attacks: Readonly<Record<string, AttackId>>;
}

export type LocalInputConfiguration = 'P1_GAMEPAD' | 'P2_GAMEPAD' | 'KEYBOARD_ONLY';

// Phaser Keyboard.KeyCodes values; kept numeric here so the data can be tested without a browser runtime.
export const PLAYER_1_MAPPING: ControllerMapping = {
  left: 65, right: 68, jump: 87, crouch: 83, block: 76,
  attacks: { KeyJ: 'light-punch', KeyK: 'heavy-punch', KeyU: 'light-kick', KeyI: 'heavy-kick', KeyO: 'special' }
};

// Mac keyboard layout requested for a player paired with a controller.
export const MAC_KEYBOARD_MAPPING: ControllerMapping = { ...PLAYER_1_MAPPING };

export const PLAYER_2_MAPPING: ControllerMapping = {
  left: 37, right: 39, jump: 38, crouch: 40, block: 16, blockEventCode: 'ShiftRight',
  // N/M and punctuation provide the same full P2 controls on keyboards without a numpad.
  attacks: { Numpad1: 'light-punch', Numpad2: 'heavy-punch', Numpad4: 'light-kick', Numpad5: 'heavy-kick', Numpad6: 'special', KeyN: 'light-punch', KeyM: 'heavy-punch', Comma: 'light-kick', Period: 'heavy-kick', Slash: 'special' }
};
