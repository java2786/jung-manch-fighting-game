import { expect, test, type Page } from '@playwright/test';

test.setTimeout(120_000);

async function waitForReady(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveAttribute('data-game-ready', 'true', { timeout: 60_000 });
  await expect(page.locator('canvas')).toHaveAttribute('data-match-state', 'READY', { timeout: 60_000 });
  await expect(page.getByRole('heading', { name: 'JUNG MANCH' })).toBeVisible();
}

const viewports = [{ width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 768, height: 1024 }, { width: 390, height: 844 }];

async function expectPanelWithinViewport(page: Page, selector: string, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  const bounds = await page.locator(selector).evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
  });
  expect(bounds.left).toBeGreaterThanOrEqual(0);
  expect(bounds.right).toBeLessThanOrEqual(viewport.width);
  expect(bounds.top).toBeGreaterThanOrEqual(0);
  expect(bounds.bottom).toBeLessThanOrEqual(viewport.height);
}

async function expectCanvasWithinViewport(page: Page, viewport: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(viewport);
  await expect.poll(() => page.locator('canvas').evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return rect.left >= 0 && rect.right <= window.innerWidth + 1 && rect.top >= 0 && rect.bottom <= window.innerHeight + 1;
  })).toBe(true);
}

test('main menu exposes all modes, help, audio settings, and responsive panels', async ({ page }) => {
  await waitForReady(page);
  await expect(page.locator('canvas')).toHaveAttribute('data-match-time', '90');
  await expect(page.locator('canvas')).toHaveAttribute('data-player-health', '100');
  await expect(page.locator('canvas')).toHaveAttribute('data-opponent-health', '100');
  await expect(page.getByRole('button', { name: 'Practice Mode' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Local Two Player' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Online Match' })).toBeVisible();
  for (const viewport of viewports) await expectPanelWithinViewport(page, '#game-menu-root [data-view="home"]', viewport);
  await page.getByRole('button', { name: 'How to Play' }).click();
  await expect(page.getByRole('heading', { name: 'How to Play' })).toBeVisible();
  await expect(page.getByText(/Both players must agree/)).toBeVisible();
  for (const viewport of viewports) await expectPanelWithinViewport(page, '#game-menu-root [data-view="help"]', viewport);
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: 'Audio Settings' }).click();
  const music = page.locator('[data-volume="music"]');
  await music.evaluate((input: HTMLInputElement) => { input.value = '33'; input.dispatchEvent(new Event('input', { bubbles: true })); });
  await expect(page.locator('[data-output="music"]')).toHaveText('33%');
  await page.locator('[data-mute]').check({ force: true });
  await page.reload();
  await waitForReady(page);
  await page.getByRole('button', { name: 'Audio Settings' }).click();
  await expect(page.locator('[data-volume="music"]')).toHaveValue('33');
  await expect(page.locator('[data-mute]')).toBeChecked();

  for (const viewport of viewports) await expectPanelWithinViewport(page, '#game-menu-root [data-view="audio"]', viewport);
});

test('first user gesture plays routed SFX and keeps effects volume independent from music', async ({ page }) => {
  const runtimeErrors: string[] = [];
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  await page.addInitScript(() => {
    const audioWindow = window as Window & { __jmAudioSourceStarts?: number; __jmAudioContextStates?: AudioContextState[] };
    audioWindow.__jmAudioSourceStarts = 0;
    audioWindow.__jmAudioContextStates = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args: Parameters<typeof start>): void {
      audioWindow.__jmAudioSourceStarts = (audioWindow.__jmAudioSourceStarts ?? 0) + 1;
      audioWindow.__jmAudioContextStates?.push(this.context.state);
      start.apply(this, args);
    };
  });
  await waitForReady(page);
  const sourceStarts = (): Promise<number> => page.evaluate(() => (window as Window & { __jmAudioSourceStarts?: number }).__jmAudioSourceStarts ?? 0);
  await page.getByRole('button', { name: 'Practice Mode' }).click();
  await expect.poll(sourceStarts).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => (window as Window & { __jmAudioContextStates?: AudioContextState[] }).__jmAudioContextStates?.includes('running') ?? false)).toBe(true);

  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Audio Settings' }).click();
  const music = page.locator('[data-volume="music"]');
  const effects = page.locator('[data-volume="effects"]');
  await music.evaluate((input: HTMLInputElement) => { input.value = '25'; input.dispatchEvent(new Event('input', { bubbles: true })); });
  await effects.evaluate((input: HTMLInputElement) => { input.value = '0'; input.dispatchEvent(new Event('input', { bubbles: true })); });
  await expect(page.locator('[data-output="music"]')).toHaveText('25%');
  await expect(page.locator('[data-output="effects"]')).toHaveText('0%');
  const beforeMutedClick = await sourceStarts();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect.poll(sourceStarts).toBe(beforeMutedClick);
  await page.reload();
  await waitForReady(page);
  await page.getByRole('button', { name: 'Audio Settings' }).click();
  await expect(music).toHaveValue('25');
  await expect(effects).toHaveValue('0');
  expect(runtimeErrors).toEqual([]);
});

test('local pause freezes the match timer and local result rematch resets both fighters', async ({ page }) => {
  await waitForReady(page);
  await page.getByRole('button', { name: 'Practice Mode' }).click();
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: { fastForwardCountdownForTesting: () => void; setAIEnabledForTesting: (enabled: boolean) => void; positionOpponent: (x: number) => void } }).__jungManchGame;
    api?.setAIEnabledForTesting(false);
    api?.positionOpponent(515);
    api?.fastForwardCountdownForTesting();
  });
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING');
  await page.keyboard.press('p');
  await expect(page.getByRole('dialog', { name: 'Take a breath.' })).toBeVisible();
  await expect.poll(() => page.locator('#game-menu-root').evaluate((root) => getComputedStyle(root).backdropFilter)).toBe('blur(5px)');
  await expect(canvas).toHaveAttribute('data-match-paused', 'true');
  const frozenTimer = await canvas.getAttribute('data-match-time');
  const frozenPlayerX = await canvas.getAttribute('data-player-x');
  const frozenOpponentX = await canvas.getAttribute('data-opponent-x');
  const frozenOpponentHealth = await canvas.getAttribute('data-opponent-health');
  await page.keyboard.down('d');
  await page.keyboard.press('j');
  await page.keyboard.up('d');
  await page.waitForTimeout(500);
  expect(await canvas.getAttribute('data-match-time')).toBe(frozenTimer);
  expect(await canvas.getAttribute('data-player-x')).toBe(frozenPlayerX);
  expect(await canvas.getAttribute('data-opponent-x')).toBe(frozenOpponentX);
  expect(await canvas.getAttribute('data-opponent-health')).toBe(frozenOpponentHealth);
  for (const viewport of viewports) {
    await expectPanelWithinViewport(page, '#game-menu-root [data-view="pause"]', viewport);
    await expectCanvasWithinViewport(page, viewport);
  }
  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(page.getByRole('dialog', { name: 'Take a breath.' })).toBeHidden();
  await expect(canvas).toHaveAttribute('data-match-paused', 'false');
  await expect.poll(async () => Number(await canvas.getAttribute('data-match-time'))).toBeLessThan(Number(frozenTimer));
  await page.waitForTimeout(350);
  expect(await canvas.getAttribute('data-opponent-health')).toBe(frozenOpponentHealth);

  await page.keyboard.press('p');
  await expect(canvas).toHaveAttribute('data-match-paused', 'true');
  await page.getByRole('button', { name: 'Return to Menu' }).click();
  await expect(canvas).toHaveAttribute('data-match-state', 'READY');
  await expect(canvas).toHaveAttribute('data-match-paused', 'false');
  await expect(page.getByRole('button', { name: 'Practice Mode' })).toBeVisible();
  await page.getByRole('button', { name: 'Practice Mode' }).click();
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await page.evaluate(() => (window as Window & { __jungManchGame?: { fastForwardCountdownForTesting: () => void } }).__jungManchGame?.fastForwardCountdownForTesting());
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING');

  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: { setHealthForTesting: (fighter: 'player' | 'opponent', health: number) => void } }).__jungManchGame;
    api?.setHealthForTesting('opponent', 0);
  });
  await expect(canvas).toHaveAttribute('data-match-state', 'PLAYER_WON');
  await expect(page.getByRole('dialog', { name: 'SPOONTAIL WINS' })).toBeVisible();
  const resultRoot = page.locator('#game-menu-root');
  await expect(resultRoot).toHaveAttribute('data-active-view', 'result');
  await expect.poll(() => resultRoot.evaluate((root) => getComputedStyle(root).backgroundImage)).toBe('none');
  await expect.poll(() => resultRoot.evaluate((root) => getComputedStyle(root).backdropFilter)).toBe('none');
  await expect(canvas).toHaveAttribute('data-player-animation', 'spoontail-victory');
  await expect(canvas).toHaveAttribute('data-opponent-animation', 'kettleronin-defeat');
  await page.keyboard.press('p');
  await expect(canvas).toHaveAttribute('data-match-state', 'PLAYER_WON');
  await expect(page.getByRole('dialog', { name: 'SPOONTAIL WINS' })).toBeVisible();
  await expect(page.getByText(/KettleRonin 0 HP/)).toBeVisible();
  for (const viewport of viewports) {
    await expectPanelWithinViewport(page, '#game-menu-root [data-view="result"]', viewport);
    await expectCanvasWithinViewport(page, viewport);
  }
  await page.getByRole('button', { name: 'Rematch' }).click();
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await expect(canvas).toHaveAttribute('data-player-health', '100');
  await expect(canvas).toHaveAttribute('data-opponent-health', '100');
  await page.evaluate(() => (window as Window & { __jungManchGame?: { fastForwardCountdownForTesting: () => void; setHealthForTesting: (fighter: 'player' | 'opponent', health: number) => void } }).__jungManchGame?.fastForwardCountdownForTesting());
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING');
  await page.evaluate(() => (window as Window & { __jungManchGame?: { setHealthForTesting: (fighter: 'player' | 'opponent', health: number) => void } }).__jungManchGame?.setHealthForTesting('opponent', 0));
  await expect(page.getByRole('dialog', { name: 'SPOONTAIL WINS' })).toBeVisible();
  await page.getByRole('button', { name: 'Return to Menu' }).click();
  await expect(canvas).toHaveAttribute('data-match-state', 'READY');
  await expect(page.getByRole('button', { name: 'Practice Mode' })).toBeVisible();
  await expect(resultRoot).toHaveAttribute('data-active-view', 'home');
});
