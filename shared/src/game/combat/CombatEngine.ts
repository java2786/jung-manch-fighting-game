import { BLOCK_DAMAGE_MULTIPLIER, createAttackHitbox, createHurtbox, rectanglesOverlap, type AttackId } from './AttackDefinitions.js';
import { Combatant } from './Combatant.js';

export interface HitEvent {
  attackId: AttackId;
  attackerId: string;
  targetId: string;
  damage: number;
  blocked: boolean;
}

export class CombatEngine {
  public constructor(private readonly blockDamageMultiplier = BLOCK_DAMAGE_MULTIPLIER) {}

  public updatePair(first: Combatant, second: Combatant, deltaSeconds: number): HitEvent[] {
    first.tick(deltaSeconds);
    second.tick(deltaSeconds);
    return [this.resolveHit(first, second), this.resolveHit(second, first)].filter((event): event is HitEvent => event !== null);
  }

  private resolveHit(attacker: Combatant, target: Combatant): HitEvent | null {
    const definition = attacker.attackDefinition;
    if (!attacker.isAttackActive || !definition) return null;
    const box = createAttackHitbox(attacker.fighter.x, attacker.fighter.y, attacker.fighter.facing, definition);
    attacker.activeHitbox = box;
    if (attacker.hasHit(target.fighter.characterId) || !rectanglesOverlap(box, createHurtbox(target.fighter.x, target.fighter.y))) return null;

    const targetFacesAttacker = target.fighter.facing === (attacker.fighter.x >= target.fighter.x ? 'right' : 'left');
    const blocked = definition.blockable && target.fighter.state === 'blocking' && targetFacesAttacker;
    const damage = target.applyDamage(definition.damage, attacker.fighter.x, blocked, this.blockDamageMultiplier, definition.knockback, definition.hitStunSeconds);
    attacker.markHit(target.fighter.characterId);
    return { attackId: definition.id, attackerId: attacker.fighter.characterId, targetId: target.fighter.characterId, damage, blocked };
  }
}
