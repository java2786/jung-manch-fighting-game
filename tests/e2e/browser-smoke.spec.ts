import { expect, test } from '@playwright/test';

test('browser smoke: initializes, launches both local modes, opens audio settings, and fits narrow layout', async ({ page }) => {
  const browserErrors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text());
  });
  page.on('pageerror', (error) => browserErrors.push(error.message));

  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-game-ready', 'true', { timeout: 60_000 });
  await expect(canvas).toHaveAttribute('data-match-state', 'READY');
  await expect(page.getByRole('heading', { name: 'JUNG MANCH' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Practice Mode' })).toBeVisible();

  await page.getByRole('button', { name: 'Practice Mode' }).click();
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING', { timeout: 6_000 });
  await page.keyboard.press('Escape');
  await expect(canvas).toHaveAttribute('data-match-state', 'READY');

  await page.getByRole('button', { name: 'Local Two Player' }).click();
  await expect(page.getByRole('heading', { name: 'Choose player devices' })).toBeVisible();
  await page.getByRole('button', { name: 'Both players: Keyboard' }).click();
  await page.getByRole('button', { name: 'Start Local Match' }).click();
  await expect(canvas).toHaveAttribute('data-game-mode', 'LOCAL_TWO_PLAYER');
  await page.keyboard.press('Enter');
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING', { timeout: 6_000 });
  await page.keyboard.press('Escape');
  await expect(canvas).toHaveAttribute('data-match-state', 'READY');

  await page.getByRole('button', { name: 'Audio Settings' }).click();
  const audioPanel = page.locator('#game-menu-root [data-view="audio"]');
  await expect(audioPanel).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  const bounds = await audioPanel.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(391);
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(845);
  expect(browserErrors).toEqual([]);
});
