export type MatchState = 'READY' | 'COUNTDOWN' | 'FIGHTING' | 'PLAYER_WON' | 'OPPONENT_WON' | 'DRAW';
export interface MatchConfig {
  durationSeconds: number;
  countdownSeconds: number;
}

export const DEFAULT_MATCH_CONFIG: Readonly<MatchConfig> = { durationSeconds: 90, countdownSeconds: 3 };

export class MatchManager {
  public state: MatchState = 'READY';
  public timeRemainingSeconds: number;
  public countdownRemainingSeconds = 0;
  private resultTransitions = 0;

  public constructor(public readonly config: Readonly<MatchConfig> = DEFAULT_MATCH_CONFIG) {
    this.timeRemainingSeconds = config.durationSeconds;
  }

  public start(): boolean {
    if (this.state !== 'READY') return false;
    this.state = 'COUNTDOWN';
    this.countdownRemainingSeconds = this.config.countdownSeconds;
    return true;
  }

  public update(deltaSeconds: number, playerHealth: number, opponentHealth: number): MatchState {
    const dt = Math.max(0, deltaSeconds);
    if (this.state === 'COUNTDOWN') {
      this.countdownRemainingSeconds = Math.max(0, this.countdownRemainingSeconds - dt);
      if (this.countdownRemainingSeconds === 0) this.state = 'FIGHTING';
      return this.state;
    }
    if (this.state !== 'FIGHTING') return this.state;

    if (playerHealth <= 0 || opponentHealth <= 0) {
      this.finish(playerHealth <= 0 && opponentHealth <= 0 ? 'DRAW' : playerHealth <= 0 ? 'OPPONENT_WON' : 'PLAYER_WON');
      return this.state;
    }

    this.timeRemainingSeconds = Math.max(0, this.timeRemainingSeconds - dt);
    if (this.timeRemainingSeconds === 0) {
      this.finish(playerHealth === opponentHealth ? 'DRAW' : playerHealth > opponentHealth ? 'PLAYER_WON' : 'OPPONENT_WON');
    }
    return this.state;
  }

  public reset(): void {
    this.state = 'READY';
    this.timeRemainingSeconds = this.config.durationSeconds;
    this.countdownRemainingSeconds = 0;
    this.resultTransitions = 0;
  }

  public get resultTransitionCount(): number { return this.resultTransitions; }

  private finish(result: Extract<MatchState, 'PLAYER_WON' | 'OPPONENT_WON' | 'DRAW'>): void {
    if (this.state !== 'FIGHTING') return;
    this.state = result;
    this.resultTransitions += 1;
  }
}
