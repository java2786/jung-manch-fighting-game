import { expect, test } from '@playwright/test';

test('retains Stage 3 movement, animation, release, and arena-boundary coverage', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-fighting-environment-ready', 'true');
  await page.keyboard.press('Enter');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: { setAIEnabledForTesting: (enabled: boolean) => void; setSeparationEnabledForTesting: (enabled: boolean) => void; fastForwardCountdownForTesting: () => void } }).__jungManchGame;
    api?.setAIEnabledForTesting(false);
    api?.setSeparationEnabledForTesting(false);
    api?.fastForwardCountdownForTesting();
  });
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING');
  await expect(canvas).toHaveAttribute('data-player-rendered', 'true');
  await expect(canvas).toHaveAttribute('data-opponent-rendered', 'true');
  await expect(canvas).toHaveAttribute('data-player-state', 'idle');
  await expect(canvas).toHaveAttribute('data-player-facing', 'right');
  await expect(canvas).toHaveAttribute('data-player-grounded', 'true');
  await expect(canvas).toHaveAttribute('data-player-animation', 'spoontail-idle');
  await expect(canvas).toHaveAttribute('width', '1280');
  await expect(canvas).toHaveAttribute('height', '720');
  const getX = async () => Number(await canvas.getAttribute('data-player-x'));
  const initialX = await getX();

  await page.keyboard.down('d');
  await expect.poll(getX).toBeGreaterThan(initialX + 20);
  await expect(canvas).toHaveAttribute('data-player-state', 'walking');
  await expect(canvas).toHaveAttribute('data-player-animation', 'spoontail-walk');
  await page.keyboard.up('d');
  await expect(canvas).toHaveAttribute('data-player-state', 'idle');
  const stoppedX = await getX();
  await page.waitForTimeout(180);
  expect(await getX()).toBe(stoppedX);

  await page.keyboard.down('w');
  await expect(canvas).toHaveAttribute('data-player-state', 'jumping');
  await expect(canvas).toHaveAttribute('data-player-animation', 'spoontail-jump');
  await page.keyboard.up('w');
  await expect(canvas).toHaveAttribute('data-player-grounded', 'true', { timeout: 3_000 });
  const beforeRightJump = Number(await canvas.getAttribute('data-player-x'));
  await page.keyboard.down('d');
  await page.keyboard.down('w');
  await expect(canvas).toHaveAttribute('data-player-grounded', 'false');
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-x'))).toBeGreaterThan(beforeRightJump + 8);
  await page.keyboard.up('w');
  await page.keyboard.up('d');
  await expect(canvas).toHaveAttribute('data-player-grounded', 'true', { timeout: 3_000 });
  const beforeLeftJump = Number(await canvas.getAttribute('data-player-x'));
  await page.keyboard.down('a');
  await page.keyboard.down('w');
  await expect(canvas).toHaveAttribute('data-player-grounded', 'false');
  await expect.poll(async () => Number(await canvas.getAttribute('data-player-x'))).toBeLessThan(beforeLeftJump - 8);
  await page.keyboard.up('w');
  await page.keyboard.up('a');
  await expect(canvas).toHaveAttribute('data-player-grounded', 'true', { timeout: 3_000 });
  await page.keyboard.down('s');
  await expect(canvas).toHaveAttribute('data-player-state', 'crouching');
  await expect(canvas).toHaveAttribute('data-player-animation', 'spoontail-crouch');
  await page.keyboard.up('s');
  await expect(canvas).toHaveAttribute('data-player-state', 'idle');

  await page.keyboard.down('a');
  await expect.poll(getX, { timeout: 15_000 }).toBe(96);
  await page.keyboard.up('a');
  await page.keyboard.down('d');
  await expect.poll(getX, { timeout: 15_000 }).toBe(1184);
  await page.keyboard.up('d');
});
