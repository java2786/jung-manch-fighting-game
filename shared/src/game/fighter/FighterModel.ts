export type FacingDirection = 'left' | 'right';
export type MovementState = 'idle' | 'walking' | 'jumping' | 'crouching';
export type FighterState = MovementState | 'blocking' | 'attack-startup' | 'attack-active' | 'attack-recovery' | 'hit-reaction';

export interface MovementConfig {
  moveSpeed: number;
  jumpVelocity: number;
  gravity: number;
  groundY: number;
  minX: number;
  maxX: number;
}

export interface MovementInput {
  horizontal: -1 | 0 | 1;
  jumpPressed: boolean;
  crouchHeld: boolean;
}

export interface FighterSnapshot {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityY: number;
  grounded: boolean;
  state: FighterState;
  facing: FacingDirection;
}

export const DEFAULT_MOVEMENT_CONFIG: Readonly<MovementConfig> = {
  moveSpeed: 320,
  jumpVelocity: -760,
  gravity: 1900,
  groundY: 590,
  minX: 90,
  maxX: 1190
};

export class FighterModel {
  public velocityY = 0;
  public grounded = true;
  public state: FighterState = 'idle';
  public facing: FacingDirection = 'right';
  public x: number;
  public y: number;

  public constructor(
    public readonly characterId: string,
    public readonly displayName: string,
    x: number,
    public readonly config: Readonly<MovementConfig> = DEFAULT_MOVEMENT_CONFIG,
    public readonly width = 192,
    public readonly height = 160
  ) {
    this.x = this.clampX(x);
    this.y = config.groundY;
  }

  public faceToward(targetX: number): void {
    if (targetX !== this.x) this.facing = targetX > this.x ? 'right' : 'left';
  }

  public update(input: MovementInput, deltaSeconds: number): void {
    const dt = Math.max(0, Math.min(deltaSeconds, 0.05));
    if (this.state === 'blocking' || this.state === 'attack-startup' || this.state === 'attack-active' || this.state === 'attack-recovery' || this.state === 'hit-reaction') return;
    if (this.grounded && input.jumpPressed && !input.crouchHeld) {
      this.grounded = false;
      this.velocityY = this.config.jumpVelocity;
      this.state = 'jumping';
    }

    if (this.grounded && input.crouchHeld) {
      this.state = 'crouching';
      return;
    }

    if (input.horizontal !== 0) {
      const speed = this.config.moveSpeed * (this.grounded ? 1 : 0.75);
      this.x = this.clampX(this.x + input.horizontal * speed * dt);
    }

    if (!this.grounded) {
      this.velocityY += this.config.gravity * dt;
      this.y += this.velocityY * dt;
      if (this.y >= this.config.groundY) {
        this.y = this.config.groundY;
        this.velocityY = 0;
        this.grounded = true;
      }
    }

    this.state = !this.grounded
      ? 'jumping'
      : input.horizontal !== 0
        ? 'walking'
        : 'idle';
  }

  public snapshot(): FighterSnapshot {
    return { x: this.x, y: this.y, width: this.width, height: this.height, velocityY: this.velocityY, grounded: this.grounded, state: this.state, facing: this.facing };
  }

  public setPosition(x: number, y = this.config.groundY): void {
    this.x = this.clampX(x);
    this.y = Math.min(this.config.groundY, y);
    this.grounded = this.y >= this.config.groundY;
    if (this.grounded) this.velocityY = 0;
  }

  public reset(x: number, facing: FacingDirection): void {
    this.x = this.clampX(x);
    this.y = this.config.groundY;
    this.velocityY = 0;
    this.grounded = true;
    this.facing = facing;
    this.state = 'idle';
  }

  public clampHorizontal(value: number): number {
    return this.clampX(value);
  }

  private clampX(value: number): number {
    return Math.max(this.config.minX, Math.min(this.config.maxX, value));
  }
}
