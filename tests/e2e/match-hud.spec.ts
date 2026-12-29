import { expect, test } from '@playwright/test';

test('fight HUD follows health, special cooldown, and the match clock', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-game-ready', 'true', { timeout: 60_000 });
  await page.getByRole('button', { name: 'Practice Mode' }).click();
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING', { timeout: 6_000 });
  await page.evaluate(() => (window as Window & { __jungManchGame?: { setAIEnabledForTesting: (enabled: boolean) => void } }).__jungManchGame?.setAIEnabledForTesting(false));
  await expect(canvas).toHaveAttribute('data-hud-p1-health', '100/100');
  await expect(canvas).toHaveAttribute('data-hud-p2-health', '100/100');
  await expect(canvas).toHaveAttribute('data-hud-time', /^01:2\d$/);
  await expect(canvas).toHaveAttribute('data-hud-p1-special-ready', 'true');
  await page.evaluate(() => {
    const game = (window as Window & { __jungManchGame?: { setHealthForTesting: (fighter: 'player' | 'opponent', health: number) => void } }).__jungManchGame;
    game?.setHealthForTesting('player', 35);
    game?.setHealthForTesting('opponent', 62);
  });
  await expect(canvas).toHaveAttribute('data-hud-p1-health', '35/100');
  await expect(canvas).toHaveAttribute('data-hud-p2-health', '62/100');
  await page.keyboard.press('o');
  await expect(canvas).toHaveAttribute('data-hud-p1-special-ready', 'false');
  await expect(canvas).toHaveAttribute('data-hud-p1-special-ready', 'true', { timeout: 2_500 });
});
