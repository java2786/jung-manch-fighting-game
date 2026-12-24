import { ATTACKS, HURTBOX, type AttackId } from '../combat/AttackDefinitions';
import { Combatant } from '../combat/Combatant';
import type { MovementInput } from '../fighter/FighterModel';

export type AIState = 'APPROACH' | 'MAINTAIN_DISTANCE' | 'ATTACK' | 'BLOCK' | 'RECOVER';
export interface AIConfig {
  preferredAttackDistance: number;
  minimumApproachDistance: number;
  maximumApproachDistance: number;
  decisionIntervalSeconds: number;
  attackProbability: number;
  blockProbability: number;
  blockDurationSeconds: number;
  reactionDelaySeconds: number;
  attackWeights: Readonly<Record<AttackId, number>>;
}

export const DEFAULT_AI_CONFIG: Readonly<AIConfig> = {
  preferredAttackDistance: 145,
  minimumApproachDistance: 104,
  maximumApproachDistance: 190,
  decisionIntervalSeconds: 0.20,
  attackProbability: 0.72,
  blockProbability: 0.18,
  blockDurationSeconds: 0.38,
  reactionDelaySeconds: 0.32,
  attackWeights: { 'light-punch': 0.35, 'heavy-punch': 0.12, 'light-kick': 0.27, 'heavy-kick': 0.18, special: 0.08 }
};

const STILL: MovementInput = { horizontal: 0, jumpPressed: false, crouchHeld: false };

export class AIController {
  public state: AIState = 'APPROACH';
  private decisionRemaining = 0;
  private reactionRemaining: number;
  private blockRemaining = 0;

  public constructor(
    private readonly self: Combatant,
    private readonly config: Readonly<AIConfig> = DEFAULT_AI_CONFIG,
    private readonly random: () => number = Math.random
  ) { this.reactionRemaining = config.reactionDelaySeconds; }

  public update(player: Combatant, isFighting: boolean, deltaSeconds: number): MovementInput {
    if (!isFighting) {
      this.self.setBlocking(false);
      this.state = 'MAINTAIN_DISTANCE';
      return STILL;
    }

    const dt = Math.max(0, deltaSeconds);
    this.self.fighter.faceToward(player.fighter.x);
    if (this.self.state === 'blocking') {
      this.blockRemaining -= dt;
      if (this.blockRemaining <= 0) {
        this.self.setBlocking(false);
        this.state = 'MAINTAIN_DISTANCE';
      } else {
        this.state = 'BLOCK';
      }
      return STILL;
    }
    if (this.self.state === 'attack-startup' || this.self.state === 'attack-active' || this.self.state === 'attack-recovery' || this.self.state === 'hit-reaction') {
      this.state = 'RECOVER';
      return STILL;
    }

    this.reactionRemaining = Math.max(0, this.reactionRemaining - dt);
    this.decisionRemaining -= dt;
    if (this.reactionRemaining > 0 || this.decisionRemaining > 0) return this.movementForState(player);
    this.decisionRemaining = this.config.decisionIntervalSeconds;

    const playerIsAttacking = player.state === 'attack-startup' || player.state === 'attack-active';
    if (playerIsAttacking && this.random01() < this.config.blockProbability) {
      this.self.setBlocking(true);
      if (this.self.state === 'blocking') {
        this.state = 'BLOCK';
        this.blockRemaining = this.config.blockDurationSeconds;
        return STILL;
      }
    }

    const distance = Math.abs(player.fighter.x - this.self.fighter.x);
    if (distance < this.config.minimumApproachDistance) {
      this.state = 'MAINTAIN_DISTANCE';
      return { ...STILL, horizontal: this.self.fighter.x >= player.fighter.x ? 1 : -1 };
    }
    if (distance > this.config.maximumApproachDistance) {
      this.state = 'APPROACH';
      return { ...STILL, horizontal: player.fighter.x > this.self.fighter.x ? 1 : -1 };
    }

    const available = (Object.keys(ATTACKS) as AttackId[]).filter((id) => {
      const definition = ATTACKS[id];
      const reach = definition.hitbox.offsetX + definition.hitbox.width + HURTBOX.width / 2;
      return distance <= reach && this.self.canStartAttack(id);
    });
    if (available.length > 0 && this.random01() < this.config.attackProbability) {
      const selected = this.selectWeightedAttack(available);
      if (selected && this.self.startAttack(selected)) {
        this.state = 'ATTACK';
        return STILL;
      }
    }

    this.state = distance > this.config.preferredAttackDistance ? 'APPROACH' : 'MAINTAIN_DISTANCE';
    return this.movementForState(player);
  }

  public reset(): void {
    this.state = 'APPROACH';
    this.decisionRemaining = 0;
    this.reactionRemaining = this.config.reactionDelaySeconds;
    this.blockRemaining = 0;
  }

  private movementForState(player: Combatant): MovementInput {
    const distance = Math.abs(player.fighter.x - this.self.fighter.x);
    if (distance < this.config.minimumApproachDistance) {
      this.state = 'MAINTAIN_DISTANCE';
      return { ...STILL, horizontal: this.self.fighter.x >= player.fighter.x ? 1 : -1 };
    }
    if (distance > this.config.maximumApproachDistance || (this.state === 'APPROACH' && distance > this.config.preferredAttackDistance)) {
      this.state = 'APPROACH';
      return { ...STILL, horizontal: player.fighter.x > this.self.fighter.x ? 1 : -1 };
    }
    this.state = 'MAINTAIN_DISTANCE';
    return STILL;
  }

  private selectWeightedAttack(available: AttackId[]): AttackId | null {
    const total = available.reduce((sum, id) => sum + Math.max(0, this.config.attackWeights[id]), 0);
    if (total <= 0) return null;
    let choice = this.random01() * total;
    for (const id of available) {
      choice -= Math.max(0, this.config.attackWeights[id]);
      if (choice < 0) return id;
    }
    return available[available.length - 1] ?? null;
  }

  private random01(): number { return Math.max(0, Math.min(0.999999, this.random())); }
}
