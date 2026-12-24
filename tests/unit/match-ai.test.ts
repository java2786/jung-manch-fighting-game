import { describe, expect, it } from 'vitest';
import { AIController, DEFAULT_AI_CONFIG, type AIConfig } from '../../client/src/game/ai/AIController';
import { Combatant } from '../../client/src/game/combat/Combatant';
import { FighterModel } from '../../client/src/game/fighter/FighterModel';
import { MatchManager } from '../../client/src/game/match/MatchManager';

const movement = { moveSpeed: 320, jumpVelocity: -760, gravity: 1900, groundY: 590, minX: 96, maxX: 1184 } as const;
function fighters(playerX = 400, aiX = 800) {
  const player = new Combatant(new FighterModel('spoontail', 'SpoonTail', playerX, movement));
  const opponent = new Combatant(new FighterModel('kettleronin', 'KettleRonin', aiX, movement));
  player.fighter.faceToward(aiX);
  opponent.fighter.faceToward(playerX);
  return { player, opponent };
}
const immediateConfig: AIConfig = { ...DEFAULT_AI_CONFIG, reactionDelaySeconds: 0, decisionIntervalSeconds: 0, attackProbability: 1, blockProbability: 0 };

describe('MatchManager', () => {
  it('starts READY, advances through countdown, and enters FIGHTING', () => {
    const match = new MatchManager({ durationSeconds: 12, countdownSeconds: 3 });
    expect(match.state).toBe('READY');
    expect(match.start()).toBe(true);
    expect(match.state).toBe('COUNTDOWN');
    match.update(2, 100, 100);
    expect(match.state).toBe('COUNTDOWN');
    match.update(1, 100, 100);
    expect(match.state).toBe('FIGHTING');
    expect(match.timeRemainingSeconds).toBe(12);
  });

  it('counts time only while fighting and selects the player on timeout health lead', () => {
    const match = new MatchManager({ durationSeconds: 5, countdownSeconds: 1 });
    match.start();
    match.update(1, 75, 60);
    match.update(3, 75, 60);
    expect(match.timeRemainingSeconds).toBe(2);
    match.update(2, 75, 60);
    expect(match.state).toBe('PLAYER_WON');
    expect(match.timeRemainingSeconds).toBe(0);
  });

  it('declares player and opponent wins on KO, a draw for simultaneous KO, and a draw on tied timeout', () => {
    const playerWin = new MatchManager({ durationSeconds: 2, countdownSeconds: 0 });
    playerWin.start(); playerWin.update(0, 100, 100); playerWin.update(0, 100, 0);
    expect(playerWin.state).toBe('PLAYER_WON');
    const opponentWin = new MatchManager({ durationSeconds: 2, countdownSeconds: 0 });
    opponentWin.start(); opponentWin.update(0, 100, 100); opponentWin.update(0, 0, 100);
    expect(opponentWin.state).toBe('OPPONENT_WON');
    const simultaneous = new MatchManager({ durationSeconds: 2, countdownSeconds: 0 });
    simultaneous.start(); simultaneous.update(0, 100, 100); simultaneous.update(0, 0, 0);
    expect(simultaneous.state).toBe('DRAW');
    const timeoutDraw = new MatchManager({ durationSeconds: 1, countdownSeconds: 0 });
    timeoutDraw.start(); timeoutDraw.update(0, 42, 42); timeoutDraw.update(1, 42, 42);
    expect(timeoutDraw.state).toBe('DRAW');
  });

  it('ends once and reset returns a clean READY state for rematch', () => {
    const match = new MatchManager({ durationSeconds: 1, countdownSeconds: 1 });
    match.start(); match.update(1, 100, 100); match.update(0, 100, 100); match.update(0, 0, 100);
    expect(match.resultTransitionCount).toBe(1);
    match.update(10, 100, 100);
    expect(match.state).toBe('OPPONENT_WON');
    expect(match.resultTransitionCount).toBe(1);
    match.reset();
    expect(match.state).toBe('READY');
    expect(match.timeRemainingSeconds).toBe(1);
    expect(match.start()).toBe(true);
  });
});

describe('AIController', () => {
  it('approaches a distant player, faces them, and maintains preferred distance', () => {
    const { player, opponent } = fighters(400, 800);
    const ai = new AIController(opponent, { ...immediateConfig, attackProbability: 0 }, () => 0.9);
    const approach = ai.update(player, true, 0.016);
    expect(approach.horizontal).toBe(-1);
    expect(ai.state).toBe('APPROACH');
    expect(opponent.fighter.facing).toBe('left');
    opponent.fighter.setPosition(540);
    const maintain = ai.update(player, true, 0.016);
    expect(maintain.horizontal).toBe(0);
    expect(ai.state).toBe('MAINTAIN_DISTANCE');
  });

  it('selects an available in-range weighted attack and observes cooldowns', () => {
    const { player, opponent } = fighters(400, 530);
    const weights: AIConfig['attackWeights'] = { 'light-punch': 1, 'heavy-punch': 0, 'light-kick': 0, 'heavy-kick': 0, special: 0 };
    const ai = new AIController(opponent, { ...immediateConfig, attackWeights: weights }, () => 0);
    ai.update(player, true, 0.016);
    expect(opponent.currentAttack).toBe('light-punch');
    expect(opponent.startAttack('heavy-kick')).toBe(false);

    const { player: p2, opponent: o2 } = fighters(400, 530);
    o2.startAttack('light-punch');
    for (let i = 0; i < 10; i += 1) o2.tick(0.05);
    const blockedAi = new AIController(o2, { ...immediateConfig, attackWeights: weights }, () => 0);
    blockedAi.update(p2, true, 0.016);
    expect(o2.currentAttack).toBeNull();
    expect(o2.cooldownRemaining('light-punch')).toBeGreaterThan(0);
  });

  it('uses weighted choices across multiple attacks instead of a single fixed move', () => {
    const pickAttack = (sample: number) => {
      const { player, opponent } = fighters(400, 520);
      new AIController(opponent, immediateConfig, () => sample).update(player, true, 0.016);
      return opponent.currentAttack;
    };
    const selected = new Set([pickAttack(0.01), pickAttack(0.40), pickAttack(0.99)]);
    expect(selected.size).toBeGreaterThan(1);
    expect(selected.has('special')).toBe(true);
  });

  it('does not attack during own recovery or hit reaction', () => {
    const { player, opponent } = fighters(400, 530);
    const ai = new AIController(opponent, immediateConfig, () => 0);
    opponent.startAttack('heavy-punch');
    expect(ai.update(player, true, 0.02).horizontal).toBe(0);
    expect(opponent.currentAttack).toBe('heavy-punch');
    opponent.applyDamage(5, 400, false, 0.25, 40, 0.3);
    expect(ai.update(player, true, 0.02).horizontal).toBe(0);
    expect(opponent.currentAttack).toBeNull();
  });

  it('occasionally blocks an incoming attack using deterministic injected randomness', () => {
    const { player, opponent } = fighters(400, 530);
    player.startAttack('heavy-punch');
    const blockingConfig = { ...immediateConfig, blockProbability: 1 };
    const ai = new AIController(opponent, blockingConfig, () => 0);
    ai.update(player, true, 0.01);
    expect(ai.state).toBe('BLOCK');
    expect(opponent.state).toBe('blocking');
  });

  it('stops decisions when the match ends and resets timers and state', () => {
    const { player, opponent } = fighters(400, 530);
    const ai = new AIController(opponent, immediateConfig, () => 0);
    expect(ai.update(player, false, 1).horizontal).toBe(0);
    expect(opponent.currentAttack).toBeNull();
    ai.reset();
    expect(ai.state).toBe('APPROACH');
    expect(ai.update(player, true, 0.01).horizontal).toBe(0);
  });
});
