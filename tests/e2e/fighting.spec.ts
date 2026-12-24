import { expect, test } from '@playwright/test';

test('loads both fighters and verifies Player 1 movement, states, release, and arena limits', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-fighting-environment-ready', 'true');
  await expect(canvas).toHaveAttribute('data-player-rendered', 'true');
  await expect(canvas).toHaveAttribute('data-opponent-rendered', 'true');
  await expect(canvas).toHaveAttribute('data-player-state', 'idle');
  await expect(canvas).toHaveAttribute('data-player-facing', 'right');
  await expect(canvas).toHaveAttribute('data-player-grounded', 'true');
  await expect(canvas).toHaveAttribute('data-player-animation', 'spoontail-idle');

  const getX = async () => Number(await canvas.getAttribute('data-player-x'));
  const initialX = await getX();
  await page.keyboard.down('d');
  await expect.poll(getX).toBeGreaterThan(initialX + 20);
  await expect(canvas).toHaveAttribute('data-player-state', 'walking');
  await expect(canvas).toHaveAttribute('data-player-animation', 'spoontail-walking');
  await page.keyboard.up('d');
  await expect(canvas).toHaveAttribute('data-player-state', 'idle');
  const stoppedX = await getX();
  await page.waitForTimeout(180);
  expect(await getX()).toBe(stoppedX);

  await page.keyboard.down('a');
  await expect.poll(getX).toBeLessThan(stoppedX - 20);
  await page.keyboard.up('a');
  await expect(canvas).toHaveAttribute('data-player-state', 'idle');

  await page.keyboard.down('w');
  await expect(canvas).toHaveAttribute('data-player-state', 'jumping');
  await expect(canvas).toHaveAttribute('data-player-animation', 'spoontail-jumping');
  await expect(canvas).toHaveAttribute('data-player-grounded', 'false');
  await page.keyboard.up('w');
  await expect(canvas).toHaveAttribute('data-player-grounded', 'true', { timeout: 3_000 });

  await page.keyboard.down('s');
  await expect(canvas).toHaveAttribute('data-player-state', 'crouching');
  await expect(canvas).toHaveAttribute('data-player-animation', 'spoontail-crouching');
  await page.keyboard.up('s');
  await expect(canvas).toHaveAttribute('data-player-state', 'idle');

  await page.keyboard.down('a');
  await expect.poll(getX, { timeout: 5_000 }).toBe(96);
  expect(await getX()).toBeGreaterThanOrEqual(96);
  await page.keyboard.up('a');
  await page.keyboard.down('d');
  await expect.poll(getX, { timeout: 5_000 }).toBe(1184);
  expect(await getX()).toBeLessThanOrEqual(1184);
  await page.keyboard.up('d');
});
