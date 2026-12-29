import { expect, test, type Page } from '@playwright/test';

type LocalApi = {
  getState: () => { player: { fighter: { x: number; facing: string; state: string }; health: number }; opponent: { fighter: { x: number; facing: string; state: string }; health: number }; matchState: string; mode: string; aiState: string; hits: Array<{ attackId: string; damage: number; blocked: boolean }> };
  positionOpponent: (x: number) => void;
  fastForwardCountdownForTesting: () => void;
  setHealthForTesting: (fighter: 'player' | 'opponent', health: number) => void;
  setRemainingTimeForTesting: (seconds: number) => void;
};
type LocalState = ReturnType<LocalApi['getState']>;

async function getGameState(page: Page): Promise<LocalState> {
  return page.evaluate(() => (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame!.getState());
}

async function chooseLocal(page: Page): Promise<void> {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-match-state', 'READY');
  await page.keyboard.press('2');
  await expect(page.getByRole('heading', { name: 'Choose player devices' })).toBeVisible();
  await page.getByRole('button', { name: 'Both players: Keyboard' }).click();
  await page.getByRole('button', { name: 'Start Local Match' }).click();
  await expect(canvas).toHaveAttribute('data-game-mode', 'LOCAL_TWO_PLAYER');
}

async function startLocal(page: Page): Promise<void> {
  const canvas = page.locator('canvas');
  await page.keyboard.press('Enter');
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await page.evaluate(() => (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame?.fastForwardCountdownForTesting());
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING');
}

test('mode selection works only in READY and local mode labels both players', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-game-mode', 'SINGLE_PLAYER');
  await page.keyboard.press('2');
  await expect(page.getByRole('heading', { name: 'Choose player devices' })).toBeVisible();
  await expect(canvas).toHaveAttribute('data-game-mode', 'SINGLE_PLAYER');
  await page.getByRole('button', { name: 'Back' }).click();
  await page.keyboard.press('1');
  await expect(canvas).toHaveAttribute('data-game-mode', 'SINGLE_PLAYER');
  await chooseLocal(page);
  await startLocal(page);
  await page.keyboard.press('1');
  await expect(canvas).toHaveAttribute('data-game-mode', 'LOCAL_TWO_PLAYER');
});

test('both players move independently and local mode leaves AI inactive', async ({ page }) => {
  await chooseLocal(page);
  await startLocal(page);
  const canvas = page.locator('canvas');
  const initial = await getGameState(page);
  const p1x = initial.player.fighter.x;
  const p2x = initial.opponent.fighter.x;
  await page.keyboard.down('d');
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-x'))).toBeGreaterThan(p1x + 20);
  await page.keyboard.up('d');
  const afterP1 = Number(await canvas.getAttribute('data-opponent-x'));
  expect(afterP1).toBe(p2x);
  await page.keyboard.down('ArrowLeft');
  await expect.poll(async () => Number(await canvas.getAttribute('data-opponent-x'))).toBeLessThan(p2x - 20);
  await page.keyboard.up('ArrowLeft');
  const opponentXBeforeDiagonal = Number(await canvas.getAttribute('data-opponent-x'));
  await page.keyboard.down('ArrowLeft');
  await page.keyboard.down('ArrowUp');
  await expect(canvas).toHaveAttribute('data-opponent-grounded', 'false');
  const jumpedState = await getGameState(page);
  expect(jumpedState.opponent.fighter.state).toBe('jumping');
  await expect.poll(async () => Number(await canvas.getAttribute('data-opponent-x'))).toBeLessThan(opponentXBeforeDiagonal - 5);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.up('ArrowLeft');
  await page.evaluate(() => (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame?.positionOpponent(843));
  await page.keyboard.down('ArrowDown');
  await expect(canvas).toHaveAttribute('data-opponent-animation', 'kettleronin-crouch');
  await page.keyboard.up('ArrowDown');
  expect(await canvas.getAttribute('data-game-mode')).toBe('LOCAL_TWO_PLAYER');
});

test('focus loss releases Player 2 movement and block inputs', async ({ page }) => {
  await chooseLocal(page);
  await startLocal(page);
  const canvas = page.locator('canvas');
  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => Number(await canvas.getAttribute('data-opponent-x'))).toBeGreaterThan(890);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  const releasedX = Number(await canvas.getAttribute('data-opponent-x'));
  await page.waitForTimeout(180);
  expect(Number(await canvas.getAttribute('data-opponent-x'))).toBe(releasedX);
  await page.evaluate(() => (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame?.positionOpponent(515));
  await page.keyboard.down('ShiftRight');
  await page.keyboard.down('j');
  await expect(canvas).toHaveAttribute('data-opponent-health', '98');
  await page.keyboard.up('j');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.waitForTimeout(650);
  await canvas.click({ position: { x: 640, y: 500 } });
  await page.keyboard.press('j');
  await expect(canvas).toHaveAttribute('data-opponent-health', '93');
});

test('Player 1 and Player 2 attacks each damage the other through CombatEngine', async ({ page }) => {
  await chooseLocal(page);
  await startLocal(page);
  const canvas = page.locator('canvas');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame;
    const x = api?.getState().player.fighter.x ?? 435;
    api?.positionOpponent(x + 80);
  });
  await page.keyboard.down('j');
  await expect(canvas).toHaveAttribute('data-opponent-health', '95');
  await page.keyboard.up('j');
  await page.waitForTimeout(650);
  await page.keyboard.down('Numpad1');
  await expect(canvas).toHaveAttribute('data-player-health', '95');
  await page.keyboard.up('Numpad1');
});

test('Player 2 keyboard-only fallback attacks work without a numeric keypad', async ({ page }) => {
  await chooseLocal(page);
  await startLocal(page);
  const canvas = page.locator('canvas');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame;
    const x = api?.getState().player.fighter.x ?? 435;
    api?.positionOpponent(x + 80);
  });
  await page.keyboard.press('n');
  await expect(canvas).toHaveAttribute('data-player-health', '95');
});

test('Player 2 special projectile travels toward Player 1 and deals special damage', async ({ page }) => {
  await chooseLocal(page);
  await startLocal(page);
  const canvas = page.locator('canvas');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame;
    const x = api?.getState().player.fighter.x ?? 435;
    api?.positionOpponent(x + 400);
  });
  await page.keyboard.press('Numpad6');
  await expect(canvas).toHaveAttribute('data-opponent-projectile-active', 'true');
  const launchX = Number(await canvas.getAttribute('data-opponent-projectile-x'));
  await expect.poll(async () => Number(await canvas.getAttribute('data-opponent-projectile-x'))).toBeLessThan(launchX - 20);
  await expect(canvas).toHaveAttribute('data-player-health', '80', { timeout: 3_000 });
  await expect(canvas).toHaveAttribute('data-opponent-projectile-active', 'false');
});

test('each player can block the other player attack', async ({ page }) => {
  await chooseLocal(page);
  await startLocal(page);
  const canvas = page.locator('canvas');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame;
    const x = api?.getState().player.fighter.x ?? 435;
    api?.positionOpponent(x + 80);
  });
  await page.keyboard.down('ShiftRight');
  await page.keyboard.down('j');
  await expect(canvas).toHaveAttribute('data-opponent-health', '98');
  await expect.poll(async () => (await getGameState(page)).hits.some((hit) => hit.blocked)).toBe(true);
  await page.keyboard.up('j');
  await page.keyboard.up('ShiftRight');
  await page.waitForTimeout(650);
  await page.keyboard.down('l');
  await page.keyboard.down('Numpad1');
  await expect(canvas).toHaveAttribute('data-player-health', '98');
  await page.keyboard.up('Numpad1');
  await page.keyboard.up('l');
});

test('both players can win and rematch resets both fighters', async ({ page }) => {
  await chooseLocal(page);
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-ready-overlay-visible', 'true');
  await startLocal(page);
  await expect(canvas).toHaveAttribute('data-ready-overlay-visible', 'false');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame;
    const x = api?.getState().player.fighter.x ?? 435;
    api?.setHealthForTesting('opponent', 5);
    api?.positionOpponent(x + 80);
  });
  await page.keyboard.press('j');
  await expect(canvas).toHaveAttribute('data-match-state', 'PLAYER_WON');
  await expect(canvas).toHaveAttribute('data-ready-overlay-visible', 'false');
  await page.keyboard.press('Enter');
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await expect(canvas).toHaveAttribute('data-ready-overlay-visible', 'true');
  expect(await getGameState(page)).toMatchObject({ mode: 'LOCAL_TWO_PLAYER', player: { health: 100 }, opponent: { health: 100 } });
  await page.evaluate(() => (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame?.fastForwardCountdownForTesting());
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame;
    const x = api?.getState().player.fighter.x ?? 435;
    api?.setHealthForTesting('player', 5);
    api?.positionOpponent(x + 80);
  });
  await page.keyboard.press('Numpad1');
  await expect(canvas).toHaveAttribute('data-match-state', 'OPPONENT_WON');
});

test('timeout compares health and equal health is a draw; switching to single player restores AI', async ({ page }) => {
  await chooseLocal(page);
  await startLocal(page);
  const canvas = page.locator('canvas');
  await page.evaluate(() => (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame?.setRemainingTimeForTesting(0));
  await expect(canvas).toHaveAttribute('data-match-state', 'DRAW');
  await page.keyboard.press('Escape');
  await expect(canvas).toHaveAttribute('data-match-state', 'READY');
  await page.keyboard.press('Enter');
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame;
    api?.setHealthForTesting('player', 40);
    api?.setHealthForTesting('opponent', 60);
    api?.fastForwardCountdownForTesting();
  });
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING');
  await page.evaluate(() => (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame?.setRemainingTimeForTesting(0));
  await expect(canvas).toHaveAttribute('data-match-state', 'OPPONENT_WON');
  await page.keyboard.press('Escape');
  await page.keyboard.press('1');
  await expect(canvas).toHaveAttribute('data-game-mode', 'SINGLE_PLAYER');
  await page.keyboard.press('Enter');
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await page.evaluate(() => (window as Window & { __jungManchGame?: LocalApi }).__jungManchGame?.fastForwardCountdownForTesting());
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING');
  const opponentX = Number(await canvas.getAttribute('data-opponent-x'));
  await expect.poll(async () => Number(await canvas.getAttribute('data-opponent-x')), { timeout: 1_500 }).toBeLessThan(opponentX);
});
