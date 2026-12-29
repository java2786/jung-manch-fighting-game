import { expect, test, type Page } from '@playwright/test';

type PadButton = { pressed: boolean; touched: boolean; value: number };
type MockPad = { index: number; id: string; connected: boolean; mapping: string; axes: number[]; buttons: PadButton[] };
type GameApi = { getState: () => { player: { fighter: { x: number } } }; fastForwardCountdownForTesting: () => void; setAIEnabledForTesting: (enabled: boolean) => void; positionOpponent: (x: number) => void };

async function installGamepadMock(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const target = window as Window & { __mockGamepads?: Array<MockPad | null> };
    target.__mockGamepads = [];
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => target.__mockGamepads ?? [] });
  });
}

async function setGamepad(page: Page, connected: boolean, index = 0): Promise<void> {
  await page.evaluate(({ connected: isConnected, index: gamepadIndex }) => {
    const target = window as Window & { __mockGamepads?: Array<MockPad | null> };
    const pad: MockPad = { index: gamepadIndex, id: 'Xbox Wireless Controller', connected: isConnected, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
    target.__mockGamepads = isConnected ? [pad] : [null];
    const event = new Event(isConnected ? 'gamepadconnected' : 'gamepaddisconnected');
    Object.defineProperty(event, 'gamepad', { value: pad });
    window.dispatchEvent(event);
    if (isConnected) window.dispatchEvent(new Event('focus'));
  }, { connected, index });
}

async function pressPadButton(page: Page, buttonIndex: number, down: boolean): Promise<void> {
  await page.evaluate(({ buttonIndex: index, down: isDown }) => {
    const target = window as Window & { __mockGamepads?: Array<MockPad | null> };
    const pad = target.__mockGamepads?.find((entry): entry is MockPad => Boolean(entry?.connected));
    if (!pad) return;
    pad.buttons[index] = { pressed: isDown, touched: isDown, value: isDown ? 1 : 0 };
  }, { buttonIndex, down });
}

async function setPadAxis(page: Page, axis: number, value: number): Promise<void> {
  await page.evaluate(({ axisIndex, value: axisValue }) => {
    const target = window as Window & { __mockGamepads?: Array<MockPad | null> };
    const pad = target.__mockGamepads?.find((entry): entry is MockPad => Boolean(entry?.connected));
    if (pad) pad.axes[axisIndex] = axisValue;
  }, { axisIndex: axis, value });
}

async function startLocal(page: Page, configuration: 'P1_GAMEPAD' | 'P2_GAMEPAD' | 'KEYBOARD_ONLY' = 'P1_GAMEPAD'): Promise<void> {
  await page.getByRole('button', { name: 'Local Two Player' }).click();
  if (configuration !== 'P1_GAMEPAD') {
    const name = configuration === 'P2_GAMEPAD' ? 'Player 1: Keyboard Player 2: Controller' : 'Both players: Keyboard';
    await page.getByRole('button', { name }).click();
  }
  await page.getByRole('button', { name: 'Start Local Match' }).click();
  await expect(page.locator('canvas')).toHaveAttribute('data-game-mode', 'LOCAL_TWO_PLAYER');
  await page.evaluate(() => (window as Window & { __jungManchGame?: GameApi }).__jungManchGame?.fastForwardCountdownForTesting());
  await expect(page.locator('canvas')).toHaveAttribute('data-match-state', 'FIGHTING');
}

test('local setup defaults to P1 controller and explains missing controller with a keyboard fallback', async ({ page }) => {
  await installGamepadMock(page);
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveAttribute('data-game-ready', 'true');
  await page.getByRole('button', { name: 'Local Two Player' }).click();
  await expect(page.getByRole('button', { name: /Player 1: Controller/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-controller-status]')).toContainText('No controller detected');
  await expect(page.getByRole('button', { name: 'Start Local Match' })).toBeDisabled();
  await page.getByRole('button', { name: 'Both players: Keyboard' }).click();
  await expect(page.getByRole('button', { name: 'Start Local Match' })).toBeEnabled();
});

test('P1 controller and P2 Mac keyboard both use the existing combat input pipeline; disconnect releases movement and reconnect resumes', async ({ page }) => {
  await installGamepadMock(page);
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveAttribute('data-game-ready', 'true');
  await setGamepad(page, true);
  await startLocal(page);
  const canvas = page.locator('canvas');
  const initialPlayerX = Number(await canvas.getAttribute('data-player-x'));
  await setPadAxis(page, 0, 0.9);
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-x'))).toBeGreaterThan(initialPlayerX + 20);
  await setPadAxis(page, 0, 0);
  const playerX = await page.evaluate(() => (window as Window & { __jungManchGame?: GameApi }).__jungManchGame!.getState().player.fighter.x);
  await page.evaluate((x) => (window as Window & { __jungManchGame?: GameApi }).__jungManchGame?.positionOpponent(x + 80), playerX);
  await pressPadButton(page, 2, true);
  await expect(canvas).toHaveAttribute('data-opponent-health', '95');
  await page.waitForTimeout(600);
  await expect(canvas).toHaveAttribute('data-opponent-health', '95');
  await pressPadButton(page, 2, false);
  await page.keyboard.press('j');
  await expect(canvas).toHaveAttribute('data-player-health', '95');
  await expect(canvas).toHaveAttribute('data-player-state', 'idle', { timeout: 1_500 });

  await setPadAxis(page, 0, 0.9);
  await expect(canvas).toHaveAttribute('data-controller-connected', 'true');
  const beforeDisconnectMove = Number(await canvas.getAttribute('data-player-x'));
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-x'))).toBeGreaterThan(beforeDisconnectMove + 10);
  const xBeforeDisconnect = Number(await canvas.getAttribute('data-player-x'));
  await setGamepad(page, false);
  await expect(canvas).toHaveAttribute('data-controller-connected', 'false');
  await page.waitForTimeout(250);
  const xAfterDisconnect = Number(await canvas.getAttribute('data-player-x'));
  expect(xAfterDisconnect - xBeforeDisconnect).toBeLessThanOrEqual(3);
  await setGamepad(page, true);
  await expect(canvas).toHaveAttribute('data-controller-connected', 'true');
  await page.evaluate((x) => (window as Window & { __jungManchGame?: GameApi }).__jungManchGame?.positionOpponent(x + 300), xAfterDisconnect);
  await setPadAxis(page, 0, 0.9);
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-x'))).toBeGreaterThan(xAfterDisconnect + 20);
});

test('P1 controller supports simultaneous stick movement and jump', async ({ page }) => {
  await installGamepadMock(page);
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveAttribute('data-game-ready', 'true');
  await setGamepad(page, true);
  await startLocal(page);
  const canvas = page.locator('canvas');
  const beforeDiagonalJump = Number(await canvas.getAttribute('data-player-x'));
  await setPadAxis(page, 0, 0.9);
  await pressPadButton(page, 0, true);
  await expect(canvas).toHaveAttribute('data-player-grounded', 'false');
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-x'))).toBeGreaterThan(beforeDiagonalJump + 8);
  await pressPadButton(page, 0, false);
  await setPadAxis(page, 0, 0);
  await expect(canvas).toHaveAttribute('data-player-grounded', 'true', { timeout: 3_000 });
});

test('reverse assignment routes keyboard to P1 and controller to P2', async ({ page }) => {
  await installGamepadMock(page);
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveAttribute('data-game-ready', 'true');
  await setGamepad(page, true);
  await startLocal(page, 'P2_GAMEPAD');
  const canvas = page.locator('canvas');
  const initial = await page.evaluate(() => (window as Window & { __jungManchGame?: GameApi }).__jungManchGame!.getState());
  await page.keyboard.down('d');
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-x'))).toBeGreaterThan(initial.player.fighter.x + 20);
  await page.keyboard.up('d');
  const opponentX = Number(await canvas.getAttribute('data-opponent-x'));
  await setPadAxis(page, 0, -0.9);
  await expect.poll(async () => Number(await canvas.getAttribute('data-opponent-x'))).toBeLessThan(opponentX - 20);
  const beforeDiagonalJump = Number(await canvas.getAttribute('data-opponent-x'));
  await pressPadButton(page, 0, true);
  await expect(canvas).toHaveAttribute('data-opponent-grounded', 'false');
  await expect.poll(async () => Number(await canvas.getAttribute('data-opponent-x'))).toBeLessThan(beforeDiagonalJump - 8);
  await pressPadButton(page, 0, false);
  await setPadAxis(page, 0, 0);
  await expect(canvas).toHaveAttribute('data-opponent-grounded', 'true', { timeout: 3_000 });
});

test('single-player accepts controller input without changing AI behavior', async ({ page }) => {
  await installGamepadMock(page);
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveAttribute('data-game-ready', 'true');
  await setGamepad(page, true);
  await page.getByRole('button', { name: 'Practice Mode' }).click();
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: GameApi }).__jungManchGame;
    api?.setAIEnabledForTesting(false);
    api?.positionOpponent(515);
    api?.fastForwardCountdownForTesting();
  });
  await expect(page.locator('canvas')).toHaveAttribute('data-match-state', 'FIGHTING');
  await pressPadButton(page, 2, true);
  await expect(page.locator('canvas')).toHaveAttribute('data-opponent-health', '95');
});
