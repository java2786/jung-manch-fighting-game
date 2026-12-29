import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';

type MockPad = { index: number; id: string; connected: boolean; mapping: string; axes: number[]; buttons: Array<{ pressed: boolean; touched: boolean; value: number }> };

test.setTimeout(120_000);

async function enterOnlineLobby(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveAttribute('data-game-ready', 'true', { timeout: 60_000 });
  await expect(page.locator('canvas')).toHaveAttribute('data-match-state', 'READY', { timeout: 60_000 });
  await page.keyboard.press('3');
  await expect(page.getByRole('dialog', { name: 'Private Match Lobby' })).toBeVisible();
  await expect(page.locator('canvas')).toHaveAttribute('data-game-mode', 'ONLINE_TWO_PLAYER');
}

async function contextPage(browser: Browser): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext();
  return { context, page: await context.newPage() };
}

test('two independent browser contexts launch and synchronize an authoritative match', async ({ browser }) => {
  const first = await contextPage(browser);
  const second = await contextPage(browser);
  const third = await contextPage(browser);
  try {
    await first.page.addInitScript(() => {
      const target = window as Window & { __mockGamepads?: Array<MockPad | null> };
      target.__mockGamepads = [];
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => target.__mockGamepads ?? [] });
    });
    await enterOnlineLobby(first.page);
    await first.page.evaluate(() => {
      const target = window as Window & { __mockGamepads?: Array<MockPad | null> };
      const gamepad: MockPad = { index: 0, id: 'Xbox Wireless Controller', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
      target.__mockGamepads = [gamepad];
      const event = new Event('gamepadconnected');
      Object.defineProperty(event, 'gamepad', { value: gamepad });
      window.dispatchEvent(event);
    });
    await first.page.getByRole('button', { name: 'Create Room' }).click();
    const firstCode = first.page.getByTestId('room-code');
    await expect(firstCode).toHaveText(/^[A-HJ-NP-Z2-9]{6}$/);
    const code = await firstCode.textContent();
    expect(code).toBeTruthy();
    await expect(first.page.getByTestId('player-1-status')).toContainText('connected · not ready');
    await expect(first.page.getByTestId('player-2-status')).toHaveText('Player 2: waiting');

    await enterOnlineLobby(second.page);
    await second.page.getByTestId('room-code-input').fill(code ?? '');
    await second.page.getByRole('button', { name: 'Join Room' }).click();
    await expect(second.page.getByTestId('room-code')).toHaveText(code ?? '');
    await expect(first.page.getByTestId('player-2-status')).toContainText('connected · not ready');
    await expect(second.page.getByTestId('player-1-status')).toContainText('connected · not ready');
    await expect(second.page.getByTestId('player-2-status')).toContainText('connected · not ready');
    await expect(first.page.getByTestId('room-status')).toHaveText('BOTH_PLAYERS_CONNECTED');

    await enterOnlineLobby(third.page);
    await third.page.getByTestId('room-code-input').fill(code ?? '');
    await third.page.getByRole('button', { name: 'Join Room' }).click();
    await expect(third.page.getByRole('alert')).toContainText('two players');
    await expect(third.page.getByTestId('active-lobby')).toBeHidden();

    await first.page.getByRole('button', { name: 'Ready', exact: true }).click();
    await expect(first.page.getByTestId('player-1-status')).toContainText('ready');
    await expect(second.page.getByTestId('player-1-status')).toContainText('ready');
    await expect(first.page.getByTestId('player-2-status')).toContainText('not ready');
    await expect(first.page.getByTestId('match-ready')).toBeHidden();
    await first.page.getByRole('button', { name: 'Not Ready', exact: true }).click();
    await expect(second.page.getByTestId('player-1-status')).toContainText('not ready');
    await first.page.getByRole('button', { name: 'Ready', exact: true }).click();
    await expect(second.page.getByTestId('player-1-status')).toContainText('ready');

    await second.page.getByRole('button', { name: 'Ready', exact: true }).click();
    await expect(first.page.locator('canvas')).toHaveAttribute('data-match-state', 'COUNTDOWN');
    await expect(second.page.locator('canvas')).toHaveAttribute('data-match-state', 'COUNTDOWN');
    await expect(first.page.locator('canvas')).toHaveAttribute('data-game-mode', 'ONLINE_TWO_PLAYER');
    await expect(second.page.locator('canvas')).toHaveAttribute('data-game-mode', 'ONLINE_TWO_PLAYER');
    await expect(first.page.locator('canvas')).toHaveAttribute('data-match-state', 'FIGHTING', { timeout: 5000 });
    await expect(second.page.locator('canvas')).toHaveAttribute('data-match-state', 'FIGHTING', { timeout: 5000 });

    const firstCanvas = first.page.locator('canvas');
    const secondCanvas = second.page.locator('canvas');
    await second.page.keyboard.down('d');
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-opponent-x'))).toBeGreaterThan(1100);
    await second.page.keyboard.up('d');
    const initialX = Number(await firstCanvas.getAttribute('data-player-x'));
    await first.page.evaluate(() => {
      const target = window as Window & { __mockGamepads?: Array<MockPad | null> };
      const pad = target.__mockGamepads?.find((entry): entry is MockPad => Boolean(entry?.connected));
      if (pad) pad.axes[0] = 0.9;
    });
    await expect.poll(async () => Number(await secondCanvas.getAttribute('data-player-x'))).toBeGreaterThan(initialX + 80);
    await first.page.evaluate(() => {
      const target = window as Window & { __mockGamepads?: Array<MockPad | null> };
      const pad = target.__mockGamepads?.find((entry): entry is MockPad => Boolean(entry?.connected));
      if (pad) pad.axes[0] = 0;
    });
    const keyboardStartX = Number(await firstCanvas.getAttribute('data-player-x'));
    await first.page.keyboard.down('d');
    await expect.poll(async () => Number(await secondCanvas.getAttribute('data-player-x'))).toBeGreaterThan(keyboardStartX + 100);
    await first.page.keyboard.up('d');
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-player-x'))).toBeGreaterThan(keyboardStartX + 80);

    await first.page.keyboard.press('w');
    await expect(firstCanvas).toHaveAttribute('data-player-grounded', 'false');
    await expect(secondCanvas).toHaveAttribute('data-player-grounded', 'false');
    await expect(firstCanvas).toHaveAttribute('data-player-grounded', 'true', { timeout: 2000 });
    await first.page.keyboard.down('s');
    await expect(firstCanvas).toHaveAttribute('data-player-state', 'crouching');
    await expect(secondCanvas).toHaveAttribute('data-player-state', 'crouching');
    await first.page.keyboard.up('s');

    await first.page.keyboard.down('d');
    await expect.poll(async () => Number(await secondCanvas.getAttribute('data-player-x'))).toBeGreaterThan(700);
    await first.page.keyboard.up('d');
    await second.page.keyboard.down('a');
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-opponent-x')) - Number(await firstCanvas.getAttribute('data-player-x'))).toBeLessThanOrEqual(104);
    await second.page.keyboard.up('a');
    await second.page.waitForTimeout(150);
    const playerTwoHealthBefore = Number(await firstCanvas.getAttribute('data-opponent-health'));
    const playerTwoXBeforeAttack = Number(await firstCanvas.getAttribute('data-opponent-x'));
    await first.page.keyboard.press('j');
    await expect.poll(async () => Number(await secondCanvas.getAttribute('data-opponent-health'))).toBeLessThan(playerTwoHealthBefore, { timeout: 3000 });
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-opponent-health'))).toBe(Number(await secondCanvas.getAttribute('data-opponent-health')));
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-opponent-x'))).toBeGreaterThan(playerTwoXBeforeAttack + 10);

    await second.page.waitForTimeout(600);
    await second.page.keyboard.press('j');
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-player-health'))).toBeLessThan(100, { timeout: 3000 });
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-player-health'))).toBe(Number(await secondCanvas.getAttribute('data-player-health')));
    await first.page.keyboard.down('l');
    await expect(firstCanvas).toHaveAttribute('data-player-state', 'blocking');
    await second.page.keyboard.down('a');
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-opponent-x')) - Number(await firstCanvas.getAttribute('data-player-x'))).toBeLessThanOrEqual(104);
    await second.page.keyboard.up('a');
    const blockedHealthBefore = Number(await firstCanvas.getAttribute('data-player-health'));
    await second.page.keyboard.press('k');
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-player-health'))).toBeLessThan(blockedHealthBefore, { timeout: 3000 });
    expect(blockedHealthBefore - Number(await firstCanvas.getAttribute('data-player-health'))).toBe(3);
    await first.page.keyboard.up('l');

    await second.page.keyboard.down('d');
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-opponent-x')) - Number(await firstCanvas.getAttribute('data-player-x'))).toBeGreaterThan(320);
    await second.page.keyboard.up('d');
    const specialHealthBefore = Number(await firstCanvas.getAttribute('data-opponent-health'));
    await first.page.keyboard.press('o');
    await expect(secondCanvas).toHaveAttribute('data-player-projectile-active', 'true', { timeout: 3000 });
    const remoteProjectileX = Number(await secondCanvas.getAttribute('data-player-projectile-x'));
    await expect.poll(async () => Number(await secondCanvas.getAttribute('data-player-projectile-x'))).toBeGreaterThan(remoteProjectileX + 20);
    await expect.poll(async () => Number(await firstCanvas.getAttribute('data-opponent-health'))).toBe(specialHealthBefore - 20, { timeout: 3000 });
    await expect(secondCanvas).toHaveAttribute('data-player-projectile-active', 'false');

    let previousHealth = Number(await firstCanvas.getAttribute('data-opponent-health'));
    for (let hit = 0; hit < 4; hit += 1) {
      await first.page.waitForTimeout(1450);
      const gap = Number(await firstCanvas.getAttribute('data-opponent-x')) - Number(await firstCanvas.getAttribute('data-player-x'));
      if (gap > 205) {
        await first.page.keyboard.down('d');
        await expect.poll(async () => Number(await firstCanvas.getAttribute('data-opponent-x')) - Number(await firstCanvas.getAttribute('data-player-x'))).toBeLessThanOrEqual(200);
        await first.page.keyboard.up('d');
        await first.page.waitForTimeout(150);
      }
      await first.page.keyboard.press('o');
      await expect.poll(async () => Number(await secondCanvas.getAttribute('data-opponent-health'))).toBeLessThan(previousHealth, { timeout: 3000 });
      previousHealth = Number(await secondCanvas.getAttribute('data-opponent-health'));
    }
    await expect(firstCanvas).toHaveAttribute('data-match-state', 'PLAYER_WON', { timeout: 3000 });
    await expect(secondCanvas).toHaveAttribute('data-match-state', 'PLAYER_WON', { timeout: 3000 });
    await expect(firstCanvas).toHaveAttribute('data-ready-overlay-visible', 'false');
    await expect(secondCanvas).toHaveAttribute('data-ready-overlay-visible', 'false');
    await expect(first.page.getByRole('dialog', { name: 'SPOONTAIL WINS' })).toBeVisible();
    await expect(second.page.getByRole('dialog', { name: 'SPOONTAIL WINS' })).toBeVisible();

    await first.page.getByRole('button', { name: 'Request Rematch' }).click();
    await expect(second.page.getByText('Opponent requested a rematch.')).toBeVisible();
    await first.page.getByRole('button', { name: 'Cancel request' }).click();
    await expect(first.page.getByRole('button', { name: 'Request Rematch' })).toBeVisible();
    await first.page.getByRole('button', { name: 'Request Rematch' }).click();
    await second.page.getByRole('button', { name: 'Request Rematch' }).click();
    await expect(firstCanvas).toHaveAttribute('data-match-state', 'COUNTDOWN', { timeout: 3000 });
    await expect(secondCanvas).toHaveAttribute('data-match-state', 'COUNTDOWN', { timeout: 3000 });
    await expect(firstCanvas).toHaveAttribute('data-ready-overlay-visible', 'true');
    await expect(secondCanvas).toHaveAttribute('data-ready-overlay-visible', 'true');
    await expect(firstCanvas).toHaveAttribute('data-player-health', '100');
    await expect(firstCanvas).toHaveAttribute('data-opponent-health', '100');
  } finally {
    await Promise.all([first.context.close(), second.context.close(), third.context.close()]);
  }
});

test('client rejects malformed code and server rejects a well-formed unknown code', async ({ page }) => {
  await enterOnlineLobby(page);
  await page.getByTestId('room-code-input').fill('abc01');
  await page.getByRole('button', { name: 'Join Room' }).click();
  await expect(page.getByRole('alert')).toContainText('six-character code');
  await page.getByTestId('room-code-input').fill('ZZZZZZ');
  await page.getByRole('button', { name: 'Join Room' }).click();
  await expect(page.getByRole('alert')).toContainText(/room|connect/i);
  await expect(page.getByTestId('active-lobby')).toBeHidden();
});
