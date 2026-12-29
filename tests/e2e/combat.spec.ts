import { expect, test, type Page } from '@playwright/test';
import type { AttackId } from '../../client/src/game/combat/AttackDefinitions';

type CombatApi = {
  getState: () => { player: { fighter: { x: number }; health: number; state: string }; opponent: { fighter: { x: number }; health: number; state: string; phase: string | null }; hits: Array<{ attackId: AttackId; damage: number; blocked: boolean }> };
  positionOpponent: (x: number) => void;
  setOpponentBlocking: (blocked: boolean) => void;
  startOpponentAttack: (id: AttackId) => boolean;
  setHitboxVisualization: (enabled: boolean) => void;
  setAIEnabledForTesting: (enabled: boolean) => void;
  fastForwardCountdownForTesting: () => void;
};

async function loadCombat(page: Page): Promise<void> {
  await page.goto('/');
  const canvas = page.locator('canvas');
  await expect(canvas).toHaveAttribute('data-fighting-environment-ready', 'true');
  await page.keyboard.press('Enter');
  await expect(canvas).toHaveAttribute('data-match-state', 'COUNTDOWN');
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: CombatApi }).__jungManchGame;
    api?.setAIEnabledForTesting(false);
    api?.fastForwardCountdownForTesting();
  });
  await expect(canvas).toHaveAttribute('data-match-state', 'FIGHTING');
}

async function putTargetInRange(page: Page): Promise<void> {
  await page.evaluate(() => {
    const api = (window as Window & { __jungManchGame?: CombatApi }).__jungManchGame;
    const x = api?.getState().player.fighter.x ?? 430;
    api?.positionOpponent(x + 80);
  });
}

const attackCases: Array<{ key: string; attack: AttackId; damage: number }> = [
  { key: 'j', attack: 'light-punch', damage: 5 },
  { key: 'k', attack: 'heavy-punch', damage: 10 },
  { key: 'u', attack: 'light-kick', damage: 7 },
  { key: 'i', attack: 'heavy-kick', damage: 12 },
  { key: 'o', attack: 'special', damage: 20 }
];

for (const { key, attack, damage } of attackCases) {
  test(`${attack} input plays its animation and applies ${damage} damage once`, async ({ page }) => {
    await loadCombat(page);
    await putTargetInRange(page);
    const canvas = page.locator('canvas');
    if (attack === 'special') {
      await page.evaluate(() => {
        const api = (window as Window & { __jungManchGame?: CombatApi }).__jungManchGame;
        const x = api?.getState().player.fighter.x ?? 435;
        api?.positionOpponent(x + 400);
      });
    }
    await page.keyboard.down(key);
    await expect(canvas).toHaveAttribute('data-player-attack', attack);
    await expect(canvas).toHaveAttribute('data-player-animation', `spoontail-${attack}`);
    if (attack === 'special') {
      await expect(canvas).toHaveAttribute('data-player-projectile-active', 'true');
      const projectileX = Number(await canvas.getAttribute('data-player-projectile-x'));
      await expect.poll(async () => Number(await canvas.getAttribute('data-player-projectile-x'))).toBeGreaterThan(projectileX + 20);
    }
    await expect.poll(() => canvas.getAttribute('data-opponent-health')).toBe(String(100 - damage));
    if (attack === 'special') await expect(canvas).toHaveAttribute('data-player-projectile-active', 'false');
    await expect(canvas).toHaveAttribute('data-opponent-health-ratio', String((100 - damage) / 100));
    await expect(canvas).toHaveAttribute('data-opponent-state', 'hit-reaction');
    await page.waitForTimeout(650);
    expect(await canvas.getAttribute('data-opponent-health')).toBe(String(100 - damage));
    await page.keyboard.up(key);
  });
}

test('attack startup rejects a second attack and holding a key does not auto-repeat', async ({ page }) => {
  await loadCombat(page);
  await putTargetInRange(page);
  const canvas = page.locator('canvas');
  await page.keyboard.down('j');
  await expect(canvas).toHaveAttribute('data-player-attack', 'light-punch');
  await page.keyboard.down('k');
  await page.waitForTimeout(850);
  expect(await canvas.getAttribute('data-opponent-health')).toBe('95');
  await page.keyboard.up('j');
  await page.keyboard.up('k');
});

test('a distant target is not hit and development hitbox visualization toggles', async ({ page }) => {
  await loadCombat(page);
  const canvas = page.locator('canvas');
  await page.keyboard.down('j');
  await page.waitForTimeout(650);
  expect(await canvas.getAttribute('data-opponent-health')).toBe('100');
  await page.keyboard.up('j');
  await page.keyboard.down('h');
  await expect(canvas).toHaveAttribute('data-hitboxes-visible', 'true');
  await page.keyboard.up('h');
});

test('blocking reduces damage and prevents normal hit reaction', async ({ page }) => {
  await loadCombat(page);
  await putTargetInRange(page);
  const canvas = page.locator('canvas');
  await page.evaluate(() => (window as Window & { __jungManchGame?: CombatApi }).__jungManchGame?.setOpponentBlocking(true));
  await page.keyboard.press('j');
  await expect.poll(() => canvas.getAttribute('data-opponent-health')).toBe('98');
  await expect(canvas).toHaveAttribute('data-opponent-state', 'blocking');
  const blockedHit = await page.evaluate(() => (window as Window & { __jungManchGame?: CombatApi }).__jungManchGame?.getState().hits[0]);
  expect(blockedHit).toMatchObject({ attackId: 'light-punch', damage: 2, blocked: true });
});

test('Player 1 block holds through an incoming training-target attack', async ({ page }) => {
  await loadCombat(page);
  await putTargetInRange(page);
  const canvas = page.locator('canvas');
  const started = await page.evaluate(() => (window as Window & { __jungManchGame?: CombatApi }).__jungManchGame?.startOpponentAttack('light-punch'));
  expect(started).toBe(true);
  await page.keyboard.down('l');
  await expect.poll(() => canvas.getAttribute('data-player-health')).toBe('98');
  await expect(canvas).toHaveAttribute('data-player-state', 'blocking');
  await page.keyboard.up('l');
});

test('KettleRonin uses the shared combat model and its own attack animation', async ({ page }) => {
  await loadCombat(page);
  await putTargetInRange(page);
  const canvas = page.locator('canvas');
  const started = await page.evaluate(() => (window as Window & { __jungManchGame?: CombatApi }).__jungManchGame?.startOpponentAttack('light-punch'));
  expect(started).toBe(true);
  await expect(canvas).toHaveAttribute('data-opponent-animation', 'kettleronin-light-punch');
  await expect.poll(() => canvas.getAttribute('data-player-health')).toBe('95');
});

test('valid unblocked hits cause knockback and hit stun', async ({ page }) => {
  await loadCombat(page);
  await putTargetInRange(page);
  const canvas = page.locator('canvas');
  await page.keyboard.press('k');
  await expect(canvas).toHaveAttribute('data-opponent-state', 'hit-reaction');
  const state = await page.evaluate(() => (window as Window & { __jungManchGame?: CombatApi }).__jungManchGame?.getState());
  expect(state?.opponent.state).toBe('hit-reaction');
  expect(state?.opponent.fighter.x).toBeGreaterThan(state?.player.fighter.x ?? 0);
});
