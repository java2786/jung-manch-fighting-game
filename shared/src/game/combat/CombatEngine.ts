import { ATTACKS, BLOCK_DAMAGE_MULTIPLIER, createAttackHitbox, createHurtbox, rectanglesOverlap, type AttackId } from './AttackDefinitions.js';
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
    const dt = Math.max(0, Math.min(deltaSeconds, 0.05));
    first.tick(deltaSeconds);
    second.tick(deltaSeconds);
    const hits = [this.updateProjectile(first, second, dt), this.updateProjectile(second, first, dt), this.resolveHit(first, second), this.resolveHit(second, first)];
    return hits.filter((event): event is HitEvent => event !== null);
  }

  public clearProjectiles(...combatants: Combatant[]): void {
    for (const combatant of combatants) combatant.projectile = null;
  }

  private resolveHit(attacker: Combatant, target: Combatant): HitEvent | null {
    const definition = attacker.attackDefinition;
    if (!attacker.isAttackActive || !definition || definition.id === 'special') return null;
    const box = createAttackHitbox(attacker.fighter.x, attacker.fighter.y, attacker.fighter.facing, definition);
    attacker.activeHitbox = box;
    if (attacker.hasHit(target.fighter.characterId) || !rectanglesOverlap(box, createHurtbox(target.fighter.x, target.fighter.y))) return null;

    const targetFacesAttacker = target.fighter.facing === (attacker.fighter.x >= target.fighter.x ? 'right' : 'left');
    const blocked = definition.blockable && target.fighter.state === 'blocking' && targetFacesAttacker;
    const damage = target.applyDamage(definition.damage, attacker.fighter.x, blocked, this.blockDamageMultiplier, definition.knockback, definition.hitStunSeconds);
    attacker.markHit(target.fighter.characterId);
    return { attackId: definition.id, attackerId: attacker.fighter.characterId, targetId: target.fighter.characterId, damage, blocked };
  }

  private updateProjectile(attacker: Combatant, target: Combatant, deltaSeconds: number): HitEvent | null {
    if (attacker.currentAttack === 'special' && attacker.isAttackActive && attacker.currentProjectileExecution !== attacker.currentExecution && !attacker.projectile) {
      const direction = attacker.fighter.facing;
      attacker.projectile = {
        x: attacker.fighter.x + (direction === 'right' ? 1 : -1) * 24,
        y: attacker.fighter.y - 112,
        direction,
        width: 32,
        height: 28
      };
      attacker.markProjectileLaunched();
    }

    const projectile = attacker.projectile;
    if (!projectile) return null;
    projectile.x += (projectile.direction === 'right' ? 1 : -1) * 480 * deltaSeconds;
    const bounds = {
      x: projectile.x - projectile.width / 2,
      y: projectile.y - projectile.height / 2,
      width: projectile.width,
      height: projectile.height
    };
    if (rectanglesOverlap(bounds, createHurtbox(target.fighter.x, target.fighter.y)) && !attacker.hasHit(target.fighter.characterId)) {
      const targetFacesAttacker = target.fighter.facing === (attacker.fighter.x >= target.fighter.x ? 'right' : 'left');
      const blocked = ATTACKS.special.blockable && target.fighter.state === 'blocking' && targetFacesAttacker;
      const damage = target.applyDamage(ATTACKS.special.damage, attacker.fighter.x, blocked, this.blockDamageMultiplier, ATTACKS.special.knockback, ATTACKS.special.hitStunSeconds);
      attacker.markHit(target.fighter.characterId);
      attacker.projectile = null;
      return { attackId: 'special', attackerId: attacker.fighter.characterId, targetId: target.fighter.characterId, damage, blocked };
    }
    if (projectile.x <= attacker.fighter.config.minX || projectile.x >= attacker.fighter.config.maxX) attacker.projectile = null;
    return null;
  }
}
