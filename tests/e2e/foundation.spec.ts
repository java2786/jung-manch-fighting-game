import { test, expect } from '@playwright/test';

test('renders the Stage 1 Phaser foundation screen', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page).toHaveTitle('Jung Manch');
  await expect(page.locator('canvas')).toHaveAttribute('data-stage-title', 'Project Foundation – Stage 1');
  await expect(page.locator('canvas')).toHaveAttribute('data-asset-preview-ready', 'true');
  await expect(page.locator('canvas')).toHaveAttribute('data-preview-animation', 'idle');
  await expect(page.locator('canvas')).toHaveAttribute('data-preview-focus', 'spoontail');
  await page.evaluate(() => {
    const preview = (window as Window & { __jungManchPreview?: { nextAnimation: () => void } }).__jungManchPreview;
    preview?.nextAnimation();
  });
  await expect(page.locator('canvas')).toHaveAttribute('data-preview-animation', 'walk');
  await page.evaluate(() => {
    const preview = (window as Window & { __jungManchPreview?: { toggleCharacter: () => void } }).__jungManchPreview;
    preview?.toggleCharacter();
  });
  await expect(page.locator('canvas')).toHaveAttribute('data-preview-focus', 'kettleronin');
  await page.evaluate(() => {
    const preview = (window as Window & { __jungManchPreview?: { togglePause: () => void } }).__jungManchPreview;
    preview?.togglePause();
  });
  await expect(page.locator('canvas')).toHaveAttribute('data-preview-paused', 'true');
  await page.waitForTimeout(150);
  await page.evaluate(() => {
    const preview = (window as Window & { __jungManchPreview?: { togglePause: () => void } }).__jungManchPreview;
    preview?.togglePause();
  });
  await expect(page.locator('canvas')).toHaveAttribute('data-preview-paused', 'false');
  await expect(page.locator('canvas')).toHaveAttribute('width', '1280');
  await expect(page.locator('canvas')).toHaveAttribute('height', '720');
  await page.screenshot({ path: 'test-results/stage-2b-asset-preview.png' });
});
