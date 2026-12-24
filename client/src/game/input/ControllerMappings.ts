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

// Phaser Keyboard.KeyCodes values; kept numeric here so the data can be tested without a browser runtime.
export const PLAYER_1_MAPPING: ControllerMapping = {
  left: 65, right: 68, jump: 87, crouch: 83, block: 76,
  attacks: { KeyJ: 'light-punch', KeyK: 'heavy-punch', KeyU: 'light-kick', KeyI: 'heavy-kick', KeyO: 'special' }
};

export const PLAYER_2_MAPPING: ControllerMapping = {
  left: 37, right: 39, jump: 38, crouch: 40, block: 16, blockEventCode: 'ShiftRight',
  attacks: { Numpad1: 'light-punch', Numpad2: 'heavy-punch', Numpad4: 'light-kick', Numpad5: 'heavy-kick', Numpad6: 'special' }
};
