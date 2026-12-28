import { expect, test, type Page } from '@playwright/test';
import type { AttackId } from '../../client/src/game/combat/AttackDefinitions';

type GameApi = {
  getState: () => {
    player: { fighter: { x: number; facing: string; state: string }; health: number; state: string; cooldowns: Record<AttackId, number> };
    opponent: { fighter: { x: number; facing: string; state: string }; health: number; state: string };
    matchState: string;
    timeRemainingSeconds: number;
    countdownRemainingSeconds: number;
    aiState: string;
  };
  positionOpponent: (x: number) => void;
  startOpponentAttack: (attack: AttackId) => boolean;
  setAIEnabledForTesting: (enabled: boolean) => void;
  setSeparationEnabledForTesting: (enabled: boolean) => void;
  fastForwardCountdownForTesting: () => void;
  setRemainingTimeForTesting: (seconds: number) => void;
  setHealthForTesting: (fighter: 'player' | 'opponent', health: number) => void;
};

async function loadReady(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveAttribute('data-match-state', 'READY');
}

async function startQuickMatch(page: Page, disableAI = true): Promise<void> {
  const canvas = page.locator('canvas');
  await page.keyboard.press('Enter');
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await page.evaluate((shouldDisableAI) => {
    const api = (window as Window & { __jungManchGame?: GameApi }).__jungManchGame;
    api?.setAIEnabledForTesting(!shouldDisableAI);
    api?.fastForwardCountdownForTesting();
  }, disableAI);
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING');
}

test('Enter starts READY countdown, then the match timer runs', async ({ page }) => {
  await loadReady(page);
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-match-time', '90');
  await page.keyboard.press('Enter');
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await expect(canvas).toHaveAttribute('data-countdown', '3');
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING', { timeout: 10_000 });
  await expect.poll(async () => Number(await canvas.getAttribute('data-match-time'))).toBeLessThan(90);
});

test('AI approaches, faces Player 1, and lands an attack using the combat system', async ({ page }) => {
  await loadReady(page);
  await startQuickMatch(page, false);
  const canvas = page.locator('canvas');
  const initial = await page.evaluate(() => (window as Window & { __jungManchGame?: GameApi }).__jungManchGame?.getState());
  expect(initial?.opponent.fighter.facing).toBe('left');
  await expect.poll(async () => Number(await canvas.getAttribute('data-opponent-x')), { timeout: 2_000 }).toBeLessThan((initial?.opponent.fighter.x ?? 900) - 40);
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-health')), { timeout: 6_000 }).toBeLessThan(100);
  const separated = await page.evaluate(() => (window as Window & { __jungManchGame?: GameApi }).__jungManchGame?.getState());
  expect((separated?.opponent.fighter.x ?? 0) - (separated?.player.fighter.x ?? 0)).toBeGreaterThanOrEqual(94);
});

test('KO ends input, announces the player, and rematch resets fighters and AI', async ({ page }) => {
  await loadReady(page);
  await startQuickMatch(page);
  const canvas = page.locator('canvas');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: GameApi }).__jungManchGame;
    const state = api?.getState();
    if (state) {
      api?.setHealthForTesting('opponent', 5);
      api?.positionOpponent(state.player.fighter.x + 80);
    }
  });
  await page.keyboard.press('j');
  await expect(canvas).toHaveAttribute('data-opponent-health', '0');
  await expect(canvas).toHaveAttribute('data-match-state', 'PLAYER_WON');
  await expect(canvas).toHaveAttribute('data-ready-overlay-visible', 'false');
  await page.keyboard.press('k');
  expect(await canvas.getAttribute('data-opponent-health')).toBe('0');
  await page.keyboard.press('Enter');
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await expect(canvas).toHaveAttribute('data-ready-overlay-visible', 'true');
  const resetState = await page.evaluate(() => (window as Window & { __jungManchGame?: GameApi }).__jungManchGame?.getState());
  expect(resetState).toMatchObject({ matchState: 'COUNTDOWN', player: { health: 100, state: 'idle' }, opponent: { health: 100, state: 'idle' }, aiState: 'APPROACH' });
  expect(resetState?.player.fighter).toMatchObject({ x: 435, facing: 'right', state: 'idle' });
  expect(resetState?.opponent.fighter).toMatchObject({ x: 870, facing: 'left', state: 'idle' });
  expect(Object.values(resetState?.player.cooldowns ?? {}).every((cooldown) => cooldown === 0)).toBe(true);
});

test('Escape resets a live match to READY without retaining combat state', async ({ page }) => {
  await loadReady(page);
  await startQuickMatch(page);
  await page.keyboard.press('j');
  await page.keyboard.press('Escape');
  const state = await page.evaluate(() => (window as Window & { __jungManchGame?: GameApi }).__jungManchGame?.getState());
  expect(state).toMatchObject({ matchState: 'READY', player: { health: 100, state: 'idle' }, opponent: { health: 100, state: 'idle' }, timeRemainingSeconds: 90 });
});

test('timeout selects the health leader and declares a draw for equal health', async ({ page }) => {
  await loadReady(page);
  await startQuickMatch(page);
  const canvas = page.locator('canvas');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: GameApi }).__jungManchGame;
    api?.setHealthForTesting('player', 80);
    api?.setHealthForTesting('opponent', 40);
    api?.setRemainingTimeForTesting(0.02);
  });
  await expect(canvas).toHaveAttribute('data-match-state', 'PLAYER_WON');

  await loadReady(page);
  await startQuickMatch(page);
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: GameApi }).__jungManchGame;
    api?.setHealthForTesting('player', 44);
    api?.setHealthForTesting('opponent', 44);
    api?.setRemainingTimeForTesting(0.02);
  });
  await expect(page.locator('canvas')).toHaveAttribute('data-match-state', 'DRAW');
});

test('AI loss through an actual hit reaction produces the opponent result', async ({ page }) => {
  await loadReady(page);
  await startQuickMatch(page, false);
  const canvas = page.locator('canvas');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: GameApi }).__jungManchGame;
    const state = api?.getState();
    if (state) {
      api?.setHealthForTesting('player', 5);
      api?.positionOpponent(state.player.fighter.x + 80);
      api?.startOpponentAttack('light-punch');
    }
  });
  await expect(canvas).toHaveAttribute('data-player-health', '0');
  await expect(canvas).toHaveAttribute('data-match-state', 'OPPONENT_WON');
});
