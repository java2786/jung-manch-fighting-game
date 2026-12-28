import { describe, expect, it } from 'vitest';
import { PLAYER_1_MAPPING, PLAYER_2_MAPPING } from '../../client/src/game/input/ControllerMappings';

describe('local keyboard mappings', () => {
  it('keeps both players on distinct movement and block keys', () => {
    expect(PLAYER_1_MAPPING).toMatchObject({
      left: 65, right: 68, jump: 87, crouch: 83, block: 76
    });
    expect(PLAYER_2_MAPPING).toMatchObject({
      left: 37, right: 39, jump: 38, crouch: 40,
      blockEventCode: 'ShiftRight'
    });
    expect([PLAYER_1_MAPPING.left, PLAYER_1_MAPPING.right, PLAYER_1_MAPPING.jump, PLAYER_1_MAPPING.crouch, PLAYER_1_MAPPING.block])
      .not.toContain(PLAYER_2_MAPPING.left);
  });

  it('maps distinct attack press codes without repeating held attacks', () => {
    expect(PLAYER_1_MAPPING.attacks).toEqual({ KeyJ: 'light-punch', KeyK: 'heavy-punch', KeyU: 'light-kick', KeyI: 'heavy-kick', KeyO: 'special' });
    expect(PLAYER_2_MAPPING.attacks).toEqual({ Numpad1: 'light-punch', Numpad2: 'heavy-punch', Numpad4: 'light-kick', Numpad5: 'heavy-kick', Numpad6: 'special', KeyN: 'light-punch', KeyM: 'heavy-punch', Comma: 'light-kick', Period: 'heavy-kick', Slash: 'special' });
    expect(Object.keys(PLAYER_1_MAPPING.attacks).some((key) => key in PLAYER_2_MAPPING.attacks)).toBe(false);
  });
});
