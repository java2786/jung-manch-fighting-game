import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';

async function enterOnlineLobby(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('canvas')).toHaveAttribute('data-match-state', 'READY');
  await page.keyboard.press('3');
  await expect(page.getByRole('dialog', { name: 'Private Match Lobby' })).toBeVisible();
  await expect(page.locator('canvas')).toHaveAttribute('data-game-mode', 'ONLINE_TWO_PLAYER');
}

async function contextPage(browser: Browser): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext();
  return { context, page: await context.newPage() };
}

test('two independent browser contexts share a private lobby and match-ready handshake', async ({ browser }) => {
  const first = await contextPage(browser);
  const second = await contextPage(browser);
  const third = await contextPage(browser);
  try {
    await enterOnlineLobby(first.page);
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
    await expect(first.page.getByTestId('match-ready')).toBeVisible();
    await expect(second.page.getByTestId('match-ready')).toBeVisible();
    await expect(first.page.getByTestId('room-status')).toHaveText('MATCH_STARTING');
    await expect(second.page.getByTestId('room-status')).toHaveText('MATCH_STARTING');
    await expect(first.page.locator('canvas')).toHaveAttribute('data-match-state', 'READY');
    await expect(second.page.locator('canvas')).toHaveAttribute('data-match-state', 'READY');

    await second.page.getByRole('button', { name: 'Leave Room' }).click();
    await expect(first.page.getByTestId('player-2-status')).toHaveText('Player 2: waiting');
    await expect(first.page.getByTestId('room-status')).toHaveText('WAITING_FOR_PLAYER');
    await first.page.getByRole('button', { name: 'Back to Modes' }).click();
    await expect(first.page.getByRole('dialog', { name: 'Private Match Lobby' })).toBeHidden();
    await expect(first.page.locator('canvas')).toHaveAttribute('data-game-mode', 'SINGLE_PLAYER');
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
