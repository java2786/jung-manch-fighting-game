import { ATTACKS, MAX_HEALTH, type AttackDefinition, type AttackId, type Rectangle } from './AttackDefinitions.js';
import { FighterModel, type FacingDirection } from '../fighter/FighterModel.js';

export type AttackPhase = 'startup' | 'active' | 'recovery';

export interface ProjectileState {
  x: number;
  y: number;
  direction: FacingDirection;
  width: number;
  height: number;
}

export class Combatant {
  public health = MAX_HEALTH;
  public currentAttack: AttackId | null = null;
  public attackPhase: AttackPhase | null = null;
  public activeHitbox: Rectangle | null = null;
  public projectile: ProjectileState | null = null;
  public lastDamage = 0;
  private phaseRemaining = 0;
  private hitStunRemaining = 0;
  private knockbackVelocity = 0;
  private readonly cooldowns = new Map<AttackId, number>();
  private readonly hitTargets = new Set<string>();
  private execution = 0;
  private projectileExecution = 0;

  public constructor(public readonly fighter: FighterModel) {}

  public get state(): string {
    return this.fighter.state;
  }

  public get attackDefinition(): Readonly<AttackDefinition> | null {
    return this.currentAttack ? ATTACKS[this.currentAttack] : null;
  }

  public canStartAttack(id: AttackId): boolean {
    return this.health > 0 && this.fighter.grounded && (this.fighter.state === 'idle' || this.fighter.state === 'walking' || this.fighter.state === 'crouching') && (this.cooldowns.get(id) ?? 0) <= 0 && (id !== 'special' || this.projectile === null);
  }

  public startAttack(id: AttackId): boolean {
    if (!this.canStartAttack(id)) return false;
    const definition = ATTACKS[id];
    this.currentAttack = id;
    this.attackPhase = 'startup';
    this.phaseRemaining = definition.startupSeconds;
    this.cooldowns.set(id, definition.cooldownSeconds);
    this.hitTargets.clear();
    this.execution += 1;
    this.activeHitbox = null;
    this.fighter.state = 'attack-startup';
    return true;
  }

  public setBlocking(held: boolean): void {
    if (held && this.health > 0 && this.fighter.grounded && ['idle', 'walking', 'crouching', 'blocking'].includes(this.fighter.state)) {
      this.currentAttack = null;
      this.attackPhase = null;
      this.activeHitbox = null;
      this.fighter.state = 'blocking';
    } else if (!held && this.fighter.state === 'blocking') {
      this.fighter.state = 'idle';
    }
  }

  public tick(deltaSeconds: number): void {
    const dt = Math.max(0, Math.min(deltaSeconds, 0.05));
    for (const [id, remaining] of this.cooldowns) this.cooldowns.set(id, Math.max(0, remaining - dt));
    this.activeHitbox = null;

    if (this.fighter.state === 'hit-reaction') {
      this.fighter.x = this.fighter.clampHorizontal(this.fighter.x + this.knockbackVelocity * dt);
      this.knockbackVelocity *= Math.max(0, 1 - dt * 8);
      this.hitStunRemaining -= dt;
      if (this.hitStunRemaining <= 0) this.fighter.state = 'idle';
      return;
    }

    if (!this.currentAttack || !this.attackPhase) return;
    this.phaseRemaining -= dt;
    if (this.phaseRemaining > 0) return;

    if (this.attackPhase === 'startup') {
      this.attackPhase = 'active';
      this.phaseRemaining = ATTACKS[this.currentAttack].activeSeconds;
      this.fighter.state = 'attack-active';
    } else if (this.attackPhase === 'active') {
      this.attackPhase = 'recovery';
      this.phaseRemaining = ATTACKS[this.currentAttack].recoverySeconds;
      this.fighter.state = 'attack-recovery';
    } else {
      this.currentAttack = null;
      this.attackPhase = null;
      this.phaseRemaining = 0;
      this.fighter.state = 'idle';
    }
  }

  public get isAttackActive(): boolean {
    return this.attackPhase === 'active' && this.currentAttack !== null;
  }

  public hasHit(targetId: string): boolean {
    return this.hitTargets.has(`${this.execution}:${targetId}`);
  }

  public markHit(targetId: string): void {
    this.hitTargets.add(`${this.execution}:${targetId}`);
  }

  public applyDamage(amount: number, attackerX: number, blocked: boolean, blockMultiplier: number, knockback: number, hitStun: number): number {
    const damage = Math.min(this.health, Math.max(0, Math.ceil(amount * (blocked ? blockMultiplier : 1))));
    this.health = Math.max(0, this.health - damage);
    this.lastDamage = damage;
    if (!blocked && damage > 0) {
      this.fighter.state = 'hit-reaction';
      this.hitStunRemaining = hitStun;
      this.knockbackVelocity = (this.fighter.x >= attackerX ? 1 : -1) * knockback / Math.max(hitStun, 0.1);
      this.currentAttack = null;
      this.attackPhase = null;
      this.activeHitbox = null;
    }
    return damage;
  }

  public cooldownRemaining(id: AttackId): number {
    return this.cooldowns.get(id) ?? 0;
  }

  public reset(x: number, facing: 'left' | 'right'): void {
    this.health = MAX_HEALTH;
    this.currentAttack = null;
    this.attackPhase = null;
    this.activeHitbox = null;
    this.lastDamage = 0;
    this.phaseRemaining = 0;
    this.hitStunRemaining = 0;
    this.knockbackVelocity = 0;
    this.cooldowns.clear();
    this.hitTargets.clear();
    this.execution = 0;
    this.projectileExecution = 0;
    this.projectile = null;
    this.fighter.reset(x, facing);
  }

  public get currentExecution(): number {
    return this.execution;
  }

  public get currentProjectileExecution(): number {
    return this.projectileExecution;
  }

  public markProjectileLaunched(): void {
    this.projectileExecution = this.execution;
  }
}
