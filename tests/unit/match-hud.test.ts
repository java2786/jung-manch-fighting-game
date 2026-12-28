import { describe, expect, it } from 'vitest';
import { formatMatchTime, healthColorAtRatio, specialReadiness } from '../../client/src/game/ui/matchHudValues';

describe('match HUD value formatting', () => {
  it('formats remaining time as a clamped MM:SS clock', () => {
    expect(formatMatchTime(90)).toBe('01:30');
    expect(formatMatchTime(0.1)).toBe('00:01');
    expect(formatMatchTime(-4)).toBe('00:00');
  });

  it('moves special readiness from empty during cooldown to full when ready', () => {
    expect(specialReadiness(1.4, 1.4)).toBe(0);
    expect(specialReadiness(0.7, 1.4)).toBe(0.5);
    expect(specialReadiness(0, 1.4)).toBe(1);
    expect(specialReadiness(1, 0)).toBe(1);
  });

  it('changes health color continuously from red through yellow to green', () => {
    expect(healthColorAtRatio(0)).toBe(0xef4444);
    expect(healthColorAtRatio(0.5)).toBe(0xeab308);
    expect(healthColorAtRatio(1)).toBe(0x22c55e);
    expect(healthColorAtRatio(2)).toBe(0x22c55e);
  });
});
