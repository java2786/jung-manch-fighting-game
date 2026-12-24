import { test, expect } from '@playwright/test';

test('renders the Stage 1 Phaser foundation screen', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page).toHaveTitle('Jung Manch');
  await expect(page.locator('canvas')).toHaveAttribute('data-stage-title', 'Project Foundation – Stage 1');
  await expect(page.locator('canvas')).toHaveAttribute('width', '1280');
  await expect(page.locator('canvas')).toHaveAttribute('height', '720');
});
