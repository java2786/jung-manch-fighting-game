import { describe, expect, it } from 'vitest';
import { FighterModel } from '../../client/src/game/fighter/FighterModel';
import { ATTACKS, BLOCK_DAMAGE_MULTIPLIER, createAttackHitbox, rectanglesOverlap } from '../../client/src/game/combat/AttackDefinitions';
import { Combatant } from '../../client/src/game/combat/Combatant';
import { CombatEngine } from '../../client/src/game/combat/CombatEngine';

const movement = { moveSpeed: 320, jumpVelocity: -760, gravity: 1900, groundY: 590, minX: 96, maxX: 1184 } as const;
function pair(firstX = 200, secondX = 280) {
  const first = new Combatant(new FighterModel('spoontail', 'SpoonTail', firstX, movement));
  const second = new Combatant(new FighterModel('kettleronin', 'KettleRonin', secondX, movement));
  first.fighter.faceToward(secondX);
  second.fighter.faceToward(firstX);
  return { first, second, engine: new CombatEngine() };
}

describe('combat definitions and state machine', () => {
  it('defines each configured attack with the specified base damage and timing fields', () => {
    expect(Object.fromEntries(Object.entries(ATTACKS).map(([id, definition]) => [id, definition.damage]))).toEqual({ 'light-punch': 5, 'heavy-punch': 10, 'light-kick': 7, 'heavy-kick': 12, special: 20 });
    for (const definition of Object.values(ATTACKS)) {
      expect(definition.startupSeconds).toBeGreaterThan(0);
      expect(definition.activeSeconds).toBeGreaterThan(0);
      expect(definition.recoverySeconds).toBeGreaterThan(0);
      expect(definition.cooldownSeconds).toBeGreaterThan(definition.startupSeconds + definition.activeSeconds + definition.recoverySeconds);
    }
  });

  it('transitions through startup, active, recovery, and idle', () => {
    const { first } = pair();
    expect(first.startAttack('light-punch')).toBe(true);
    expect(first.state).toBe('attack-startup');
    first.tick(0.05); first.tick(0.05);
    expect(first.attackPhase).toBe('startup');
    first.tick(0.05);
    expect(first.attackPhase).toBe('active');
    expect(first.state).toBe('attack-active');
    first.tick(0.05);
    first.tick(0.05);
    expect(first.attackPhase).toBe('recovery');
    expect(first.state).toBe('attack-recovery');
    for (let index = 0; index < 5; index += 1) first.tick(0.05);
    expect(first.state).toBe('idle');
    expect(first.attackPhase).toBeNull();
  });

  it('rejects overlapping attacks and enforces the attack cooldown', () => {
    const { first } = pair();
    expect(first.startAttack('light-punch')).toBe(true);
    expect(first.startAttack('heavy-kick')).toBe(false);
    for (let index = 0; index < 10; index += 1) first.tick(0.05);
    expect(first.state).toBe('idle');
    expect(first.cooldownRemaining('light-punch')).toBeGreaterThan(0);
    expect(first.startAttack('light-punch')).toBe(false);
    first.tick(0.05);
    first.tick(0.05);
    expect(first.startAttack('light-punch')).toBe(true);
  });

  it('prevents blocking and attacking at the same time', () => {
    const { first } = pair();
    first.setBlocking(true);
    expect(first.state).toBe('blocking');
    expect(first.startAttack('light-punch')).toBe(false);
    first.setBlocking(false);
    expect(first.startAttack('light-punch')).toBe(true);
    first.setBlocking(true);
    expect(first.state).toBe('attack-startup');
  });

  it('mirrors hitboxes according to facing and uses deterministic rectangle overlap', () => {
    const right = createAttackHitbox(200, 590, 'right', ATTACKS['light-punch']);
    const left = createAttackHitbox(200, 590, 'left', ATTACKS['light-punch']);
    expect(right.x).toBe(218);
    expect(left.x).toBe(94);
    expect(rectanglesOverlap(right, { x: 250, y: 490, width: 76, height: 108 })).toBe(true);
    expect(rectanglesOverlap(right, { x: 400, y: 490, width: 76, height: 108 })).toBe(false);
  });

  it('registers a valid active hit once and applies configured damage', () => {
    const { first, second, engine } = pair();
    first.startAttack('light-punch');
    const events = [];
    let reactionObserved = false;
    for (let index = 0; index < 12; index += 1) {
      const stepEvents = engine.updatePair(first, second, 0.05);
      events.push(...stepEvents);
      if (stepEvents.length > 0) reactionObserved = second.state === 'hit-reaction';
    }
    expect(events.filter((event) => event.targetId === 'kettleronin')).toHaveLength(1);
    expect(second.health).toBe(95);
    expect(reactionObserved).toBe(true);
  });

  it('does not register damage outside range', () => {
    const { first, second, engine } = pair(200, 500);
    first.startAttack('light-punch');
    const events = Array.from({ length: 12 }, () => engine.updatePair(first, second, 0.05)).flat();
    expect(events).toHaveLength(0);
    expect(second.health).toBe(100);
  });

  it('launches a special projectile forward, moves it, and damages only on collision once', () => {
    const { first, second, engine } = pair(200, 500);
    expect(first.startAttack('special')).toBe(true);
    for (let index = 0; index < 7; index += 1) engine.updatePair(first, second, 0.05);
    expect(first.projectile).not.toBeNull();
    expect(first.projectile?.direction).toBe('right');
    const launchX = first.projectile!.x;
    expect(launchX).toBeGreaterThan(first.fighter.x + 24);
    expect(second.health).toBe(100);
    const hits = Array.from({ length: 10 }, () => engine.updatePair(first, second, 0.05)).flat();
    expect(hits.filter((hit) => hit.attackId === 'special')).toHaveLength(1);
    expect(second.health).toBe(80);
    expect(first.projectile).toBeNull();
  });

  it('launches a special projectile left when facing left', () => {
    const { first, second, engine } = pair(800, 500);
    expect(first.fighter.facing).toBe('left');
    expect(first.startAttack('special')).toBe(true);
    for (let index = 0; index < 7; index += 1) engine.updatePair(first, second, 0.05);
    const launchX = first.projectile?.x ?? 0;
    expect(launchX).toBeLessThan(first.fighter.x - 24);
    for (let index = 0; index < 12; index += 1) engine.updatePair(first, second, 0.05);
    expect(second.health).toBe(80);
    expect(first.projectile).toBeNull();
  });

  it('clears an unhit projectile at arena bounds and on explicit match cleanup', () => {
    const { first, second, engine } = pair(500, 200);
    first.fighter.facing = 'right';
    expect(first.startAttack('special')).toBe(true);
    for (let index = 0; index < 30 && first.projectile === null; index += 1) engine.updatePair(first, second, 0.05);
    expect(first.projectile).not.toBeNull();
    for (let index = 0; index < 30 && first.projectile !== null; index += 1) engine.updatePair(first, second, 0.05);
    expect(first.projectile).toBeNull();
    expect(second.health).toBe(100);

    first.reset(500, 'right');
    first.startAttack('special');
    for (let index = 0; index < 7; index += 1) engine.updatePair(first, second, 0.05);
    expect(first.projectile).not.toBeNull();
    engine.clearProjectiles(first, second);
    expect(first.projectile).toBeNull();
    expect(second.projectile).toBeNull();
  });

  it('applies the existing blocking rule to a special projectile', () => {
    const { first, second, engine } = pair(200, 500);
    second.setBlocking(true);
    expect(first.startAttack('special')).toBe(true);
    const hits = Array.from({ length: 20 }, () => engine.updatePair(first, second, 0.05)).flat();
    expect(hits.filter((hit) => hit.attackId === 'special')).toHaveLength(1);
    expect(hits.find((hit) => hit.attackId === 'special')).toMatchObject({ damage: 5, blocked: true });
    expect(second.health).toBe(95);
  });

  it('reduces blockable damage to 25 percent chip and avoids hit reaction', () => {
    const { first, second, engine } = pair();
    second.setBlocking(true);
    first.startAttack('light-punch');
    const events = Array.from({ length: 12 }, () => engine.updatePair(first, second, 0.05)).flat();
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ damage: 2, blocked: true });
    expect(BLOCK_DAMAGE_MULTIPLIER).toBe(0.25);
    expect(second.health).toBe(98);
    expect(second.state).toBe('blocking');
  });

  it('applies hit stun and outward knockback, then returns to idle', () => {
    const { first, second, engine } = pair();
    first.startAttack('heavy-kick');
    for (let index = 0; index < 6; index += 1) engine.updatePair(first, second, 0.05);
    expect(second.state).toBe('hit-reaction');
    expect(second.startAttack('light-punch')).toBe(false);
    const before = second.fighter.x;
    engine.updatePair(first, second, 0.05);
    expect(second.fighter.x).toBeGreaterThan(before);
    for (let index = 0; index < 8; index += 1) engine.updatePair(first, second, 0.05);
    expect(second.state).toBe('idle');
  });

  it('clamps health at zero and rejects attacks while airborne or in hit stun', () => {
    const { first } = pair();
    first.health = 4;
    expect(first.applyDamage(20, 100, false, 0.25, 100, 0.4)).toBe(4);
    expect(first.health).toBe(0);
    expect(first.startAttack('light-punch')).toBe(false);
    const airborne = pair().first;
    airborne.fighter.grounded = false;
    airborne.fighter.state = 'jumping';
    expect(airborne.startAttack('light-punch')).toBe(false);
  });
});
