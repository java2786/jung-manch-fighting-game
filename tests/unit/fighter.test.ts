import { describe, expect, it } from 'vitest';
import { FighterModel } from '../../client/src/game/fighter/FighterModel';

const config = { moveSpeed: 100, jumpVelocity: -200, gravity: 400, groundY: 300, minX: 20, maxX: 180 } as const;

describe('FighterModel movement', () => {
  it('starts idle, grounded, and inside its movement boundary', () => {
    const fighter = new FighterModel('spoontail', 'SpoonTail', 100, config);
    expect(fighter.snapshot()).toMatchObject({ x: 100, y: 300, width: 192, height: 160, velocityY: 0, grounded: true, state: 'idle', facing: 'right' });
  });

  it('moves left and right with delta time and clamps at arena edges', () => {
    const fighter = new FighterModel('spoontail', 'SpoonTail', 100, config);
    fighter.update({ horizontal: -1, jumpPressed: false, crouchHeld: false }, 0.05);
    expect(fighter.x).toBe(95);
    expect(fighter.state).toBe('walking');
    fighter.update({ horizontal: 1, jumpPressed: false, crouchHeld: false }, 0.05);
    expect(fighter.x).toBe(100);
    fighter.x = 21;
    fighter.update({ horizontal: -1, jumpPressed: false, crouchHeld: false }, 0.05);
    expect(fighter.x).toBe(20);
    fighter.x = 179;
    fighter.update({ horizontal: 1, jumpPressed: false, crouchHeld: false }, 0.05);
    expect(fighter.x).toBe(180);
  });

  it('jumps once, stays airborne until gravity lands it, then returns to idle', () => {
    const fighter = new FighterModel('spoontail', 'SpoonTail', 100, config);
    fighter.update({ horizontal: 0, jumpPressed: true, crouchHeld: false }, 0.01);
    expect(fighter.state).toBe('jumping');
    expect(fighter.grounded).toBe(false);
    expect(fighter.y).toBeLessThan(300);
    const velocityAtApexApproach = fighter.velocityY;
    fighter.update({ horizontal: 0, jumpPressed: true, crouchHeld: false }, 0.01);
    expect(fighter.velocityY).toBeGreaterThan(velocityAtApexApproach);
    for (let i = 0; i < 100; i += 1) fighter.update({ horizontal: 0, jumpPressed: false, crouchHeld: false }, 0.05);
    expect(fighter.snapshot()).toMatchObject({ y: 300, velocityY: 0, grounded: true, state: 'idle' });
  });

  it('crouches while held and returns to idle on release', () => {
    const fighter = new FighterModel('spoontail', 'SpoonTail', 100, config);
    fighter.update({ horizontal: 1, jumpPressed: false, crouchHeld: true }, 0.05);
    expect(fighter.state).toBe('crouching');
    expect(fighter.x).toBe(100);
    fighter.update({ horizontal: 0, jumpPressed: false, crouchHeld: false }, 0.05);
    expect(fighter.state).toBe('idle');
  });

  it('moves left and right during a jump with reduced air speed and lands normally', () => {
    const fighter = new FighterModel('test', 'Test', 100, config);
    fighter.update({ horizontal: 1, jumpPressed: true, crouchHeld: false }, 0.05);
    expect(fighter.grounded).toBe(false);
    expect(fighter.x).toBeCloseTo(103.75);
    expect(fighter.y).toBeLessThan(300);
    const velocityAfterTakeoff = fighter.velocityY;
    fighter.update({ horizontal: -1, jumpPressed: true, crouchHeld: false }, 0.05);
    expect(fighter.x).toBeCloseTo(100);
    expect(fighter.velocityY).toBeGreaterThan(velocityAfterTakeoff);
    expect(fighter.velocityY).toBeGreaterThan(config.jumpVelocity);
    for (let index = 0; index < 100; index += 1) fighter.update({ horizontal: 0, jumpPressed: false, crouchHeld: false }, 0.05);
    expect(fighter.grounded).toBe(true);
    expect(fighter.y).toBe(config.groundY);
  });

  it('clamps airborne horizontal movement at both arena boundaries', () => {
    const fighter = new FighterModel('test', 'Test', 179, config);
    fighter.update({ horizontal: 1, jumpPressed: true, crouchHeld: false }, 0.05);
    expect(fighter.x).toBe(180);
    fighter.setPosition(21);
    fighter.state = 'jumping';
    fighter.grounded = false;
    fighter.update({ horizontal: -1, jumpPressed: true, crouchHeld: false }, 0.05);
    expect(fighter.x).toBe(20);
  });

  it('does not let crouch or idle override an airborne jump', () => {
    const fighter = new FighterModel('spoontail', 'SpoonTail', 100, config);
    fighter.update({ horizontal: 0, jumpPressed: true, crouchHeld: false }, 0.01);
    fighter.update({ horizontal: 1, jumpPressed: false, crouchHeld: true }, 0.01);
    expect(fighter.state).toBe('jumping');
    expect(fighter.grounded).toBe(false);
  });

  it('faces toward the opponent', () => {
    const fighter = new FighterModel('spoontail', 'SpoonTail', 100, config);
    fighter.faceToward(150);
    expect(fighter.facing).toBe('right');
    fighter.faceToward(50);
    expect(fighter.facing).toBe('left');
  });
});
