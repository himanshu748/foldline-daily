import { expect, test, type Page } from '@playwright/test';
import type { CompleteResponse, InitResponse } from '../../src/shared/api';
import { harnessPuzzle } from './puzzle';

async function solveFixture(page: Page) {
  const secondHinge = page.getByRole('button', { name: /^Hinge 2,/ });
  await expect(async () => {
    await page.keyboard.press('2');
    await expect(secondHinge).toHaveAttribute('aria-pressed', 'true', { timeout: 500 });
  }).toPass({ timeout: 5_000 });
  // The shortest solution for the harness board dated 2026-11-19.
  for (const key of ['1', 'ArrowUp', 'ArrowUp', '2', 'ArrowDown', '3', 'ArrowUp', '4', 'ArrowDown']) {
    await page.keyboard.press(key);
  }
}

test('keyboard help, first score, private fold replay, and practice at phone width', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let submissions = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/attempt/complete') submissions++;
  });
  await page.goto('/src/client/game.html');

  const helpButton = page.locator('button[aria-label="How to play"]');
  await helpButton.click();
  const help = page.getByRole('dialog', { name: 'Fold the paper into the shape' });
  const helpHeading = help.getByRole('heading');
  await expect(helpHeading).toBeFocused();
  await helpButton.evaluate((button) => (button as HTMLElement).focus());
  await expect(helpHeading).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(help.getByRole('button', { name: 'Start folding' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(help).toHaveCount(0);
  await expect(helpButton).toBeFocused();

  await solveFixture(page);
  const result = page.getByRole('dialog', { name: /5 folds, par 5/ });
  const resultHeading = result.getByRole('heading', { level: 2 });
  await expect(resultHeading).toBeFocused();
  await helpButton.evaluate((button) => (button as HTMLElement).focus());
  await expect(resultHeading).toBeFocused();
  await expect(result.getByRole('region', { name: 'Leaderboard' }).getByText('harness (you)')).toBeVisible();
  const teaser = result.getByText(/Up next: Friday’s puzzle \(standard tier: 5 panels\)\. Unlocks in/);
  await expect(teaser).toBeVisible();
  if (process.env.FOLDLINE_TEASER_SCREENSHOT)
    await teaser.screenshot({ path: process.env.FOLDLINE_TEASER_SCREENSHOT });

  const shareGrid = await result.locator('.card__grid').innerText();
  await result.getByRole('button', { name: 'Replay your folds' }).click();
  const replay = result.getByRole('region', { name: 'Private fold replay' });
  await expect(replay.getByText('Fold 0 of 5. Starting position.')).toBeVisible();
  const previous = replay.getByRole('button', { name: 'Previous fold' });
  const next = replay.getByRole('button', { name: 'Next fold' });
  await expect(previous).toBeDisabled();
  const canvas = replay.locator('canvas');
  const initial = await canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL());
  await next.click();
  await expect(replay.getByText('Fold 1 of 5. Hinge 1 set flat.')).toBeVisible();
  await expect.poll(() => canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL())).not.toBe(initial);
  for (let step = 1; step < 5; step++) await next.click();
  await expect(replay.getByText('Fold 5 of 5. Hinge 4 set down.')).toBeVisible();
  await expect(next).toBeDisabled();
  await previous.click();
  await expect(replay.getByText(/^Fold 4 of 5\./)).toBeVisible();
  await result.getByRole('button', { name: 'Hide fold replay' }).click();
  await expect(replay).toHaveCount(0);
  expect(await result.locator('.card__grid').innerText()).toBe(shareGrid);
  expect(submissions).toBe(1);

  await result.getByRole('button', { name: 'Practice this puzzle' }).click();
  await expect(result).toHaveCount(0);
  await expect(page.getByText('Practice run: your score is safe.')).toBeVisible();
  await solveFixture(page);
  await expect(result.getByText('Your score today stays 5 folds.')).toBeVisible();
  await expect(result.getByRole('button', { name: 'Replay practice folds' })).toBeVisible();
  expect(submissions).toBe(1);
  expect(errors).toEqual([]);
});

test('the phone controls explain the goal and clear the hint after the first fold', async ({ page }) => {
  await page.route('**/api/init', async (route) => {
    const response = await route.fetch();
    const init: InitResponse = await response.json();
    await route.fulfill({ response, json: { ...init, startedAt: null, result: null } });
  });
  await page.goto('/src/client/game.html');
  const hint = page.getByText('Match the outline. Pick a numbered hinge, then tap an available fold button.');
  const dock = page.getByRole('group', { name: 'Fold controls' });
  await expect(hint).toBeInViewport();
  await dock.getByRole('button', { name: /^Hinge 2,/ }).click();
  const up = dock.getByRole('button', { name: 'Fold hinge 2 up' });
  const down = dock.getByRole('button', { name: 'Fold hinge 2 down' });
  await (await up.isEnabled() ? up : down).click();
  await expect(page.getByLabel('1 folds')).toBeVisible();
  await expect(hint).toHaveCount(0);
});

test('a result that cannot be posted is available to copy', async ({ page }) => {
  const text = 'Foldline Day 1 · 5 folds · 0:06\n🟦🟦🟦🟦🟦';
  await page.route('**/api/share', route => route.fulfill({ json: { type: 'share', status: 'copy', text } }));
  await page.goto('/src/client/game.html');
  await solveFixture(page);
  const comment = page.getByRole('button', { name: 'Comment your result' });
  await comment.click();
  await expect(page.getByText('Copy your result to share it.')).toBeVisible();
  await expect(comment).toHaveCount(0);
  const copy = page.getByRole('textbox', { name: 'Shareable result text' });
  await expect(copy).toHaveValue(text);
  await copy.focus();
  await expect.poll(() => copy.evaluate((node: HTMLTextAreaElement) => node.selectionEnd - node.selectionStart)).toBe(text.length);
});

test('the inline post names the Review action for returning keyboard and screen-reader players', async ({ page }) => {
  await page.route('**/api/init', route => route.fulfill({ json: {
    result: { folds: 5, par: 5, ms: 12500 },
    streak: { current: 1 },
  } }));
  await page.goto('/src/client/splash.html');
  const review = page.getByRole('button', { name: 'Review Foldline day 1, par 5' });
  await expect(review).toContainText('Review');
  await expect(review).toContainText('Solved in 5 (par 5)');
});

test('a saved solve stays visible when the leaderboard comparison is unavailable', async ({ page }) => {
  await page.route('**/api/init', async (route) => {
    const response = await route.fetch();
    const init: InitResponse = await response.json();
    await route.fulfill({ response, json: { ...init, startedAt: null, result: null } });
  });
  await page.route('**/api/attempt/complete', async (route) => {
    const response = await route.fetch();
    const saved: CompleteResponse = await response.json();
    await route.fulfill({ response, json: { ...saved, field: null } satisfies CompleteResponse });
  });

  await page.goto('/src/client/game.html');
  await solveFixture(page);

  const result = page.getByRole('dialog', { name: /5 folds, par 5/ });
  await expect(result.getByText('Leaderboard comparison is unavailable.')).toBeVisible();
  await expect(result.getByRole('img', { name: /How today's players did/ })).toHaveCount(0);
  await expect(result.getByRole('button', { name: 'Comment your result' })).toBeVisible();
});

test('the 2D board stays playable when WebGL is unavailable', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type.startsWith('webgl') ? null : Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });
  await page.route('**/api/init', async (route) => {
    const response = await route.fetch();
    const init: InitResponse = await response.json();
    await route.fulfill({ response, json: { ...init, startedAt: null, result: null } });
  });

  await page.goto('/src/client/game.html');
  await expect(page.getByText('2D view. Use the fold buttons or arrow keys.', { exact: true })).toBeVisible();
  await expect(page.locator('.hud__progress')).toHaveText(/\d of [1-9] in place/);
  const canvas = page.locator('.stage__canvas[aria-hidden="true"]');
  const initial = await canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  await page.getByRole('button', { name: /^Hinge 1,/ }).click();
  await page.getByRole('button', { name: 'Fold hinge 1 up' }).click();
  await expect(page.getByRole('button', { name: 'Hinge 1, folded flat' })).toBeVisible();
  await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())).not.toBe(initial);
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('button', { name: 'Hinge 1, folded up' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the result stays visible when a stalled leaderboard needs a retry', async ({ page }) => {
  await page.route('**/api/init', async (route) => {
    const response = await route.fetch();
    const init: InitResponse = await response.json();
    await route.fulfill({ response, json: { ...init, startedAt: null, result: null } });
  });
  let reads = 0;
  await page.route('**/api/leaderboard', async (route) => {
    // Leave only the first request open, so the client must stop waiting on it.
    if (++reads > 1) await route.continue();
  });

  await page.goto('/src/client/game.html');
  await solveFixture(page);
  const result = page.getByRole('dialog', { name: /5 folds, par 5/ });
  const leaderboard = result.getByRole('region', { name: 'Leaderboard' });
  await expect(leaderboard.getByText('The leaderboard did not load.')).toBeVisible({ timeout: 6_000 });
  await expect(result.getByRole('button', { name: 'Comment your result' })).toBeVisible();
  await leaderboard.getByRole('button', { name: 'Retry leaderboard' }).click();
  await expect(leaderboard.getByText('harness (you)')).toBeVisible();
  expect(reads).toBe(2);
});

test('a signed-out solve survives reload and offers the Reddit login prompt', async ({ page }) => {
  await page.route('**/api/init', async (route) => {
    const response = await route.fetch();
    const init: InitResponse = await response.json();
    await route.fulfill({
      response,
      json: {
        ...init,
        user: { loggedIn: false, name: null },
        startedAt: null,
        result: null,
        field: init.field ? { ...init.field, rank: null, standing: null } : null,
      } satisfies InitResponse,
    });
  });
  await page.route('**/api/attempt/complete', (route) =>
    route.fulfill({
      status: 401,
      json: { status: 'error', code: 'login', message: 'Log in to Reddit to save your result.' },
    })
  );

  await page.goto('/src/client/game.html');
  const rejectedSave = page.waitForResponse('**/api/attempt/complete');
  await solveFixture(page);
  expect((await rejectedSave).status()).toBe(401);

  const result = page.getByRole('dialog', { name: /5 folds, par 5/ });
  const login = result.getByRole('button', { name: 'Log in to comment' });
  await expect(login).toBeVisible();
  await expect(result.getByRole('button', { name: 'Comment your result' })).toHaveCount(0);

  await page.reload();
  await expect(login).toBeVisible();
  const prompt = page.waitForEvent('console', (message) => message.text() === 'showLoginPrompt');
  await login.click();
  await prompt;
});

test('an unfinished attempt keeps its timer, folds and undo history across reload', async ({ page }) => {
  const startedAt = Date.now() - 30_000;
  let starts = 0;
  let submissions = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/attempt/complete') submissions++;
  });
  await page.route('**/api/attempt/start', (route) => {
    starts++;
    return route.fulfill({ json: { type: 'start', startedAt } });
  });
  await page.route('**/api/init', async (route) => {
    const response = await route.fetch();
    const init: InitResponse = await response.json();
    await route.fulfill({ response, json: { ...init, result: null, startedAt: starts ? startedAt : null } });
  });

  await page.goto('/src/client/game.html');
  await page.keyboard.press('1');
  const started = page.waitForResponse('**/api/attempt/start');
  await page.keyboard.press('ArrowUp');
  await started;
  await page.keyboard.press('ArrowUp');
  await expect(page.getByLabel('2 folds', { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByLabel('2 folds', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Hinge 1, folded up' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo last fold (costs one fold)' }).click();
  await expect(page.getByRole('button', { name: 'Hinge 1, folded flat' })).toBeVisible();
  await expect(page.getByLabel('3 folds', { exact: true })).toBeVisible();
  const completed = page.waitForRequest('**/api/attempt/complete');
  const accepted = page.waitForResponse('**/api/attempt/complete');
  for (const key of ['1', 'ArrowUp', '2', 'ArrowDown', '3', 'ArrowUp', '4', 'ArrowDown']) {
    await page.keyboard.press(key);
  }
  const submission = (await completed).postDataJSON();
  expect(submission.moves).toEqual([[1, 0], [1, 90], [1, 0], [1, 90], [2, -90], [3, 0], [4, -90]]);
  expect(submission.clientMs).toBeGreaterThanOrEqual(30_000);
  expect((await accepted).status()).toBe(200);
  expect(starts).toBe(1);
  expect(submissions).toBe(1);
});

test('a solved puzzle is retried after reloading during score submission', async ({ page }) => {
  await page.route('**/api/init', async (route) => {
    const response = await route.fetch();
    const init: InitResponse = await response.json();
    await route.fulfill({ response, json: { ...init, result: null } });
  });
  let attempts = 0;
  let release!: () => void;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/attempt/complete', async (route) => {
    if (++attempts === 1) {
      await hold;
      await route.abort().catch(() => undefined);
      return;
    }
    await route.continue();
  });

  try {
    await page.goto('/src/client/game.html');
    const first = page.waitForRequest('**/api/attempt/complete');
    await solveFixture(page);
    const original = (await first).postDataJSON();
    // Check before navigation can abort the request and run its failure handler.
    const pending = await page.evaluate(() => JSON.parse(localStorage.getItem('foldline:pending:t3_harness') ?? 'null'));
    expect(pending).toMatchObject(original);
    const retried = page.waitForRequest('**/api/attempt/complete', { timeout: 5_000 });
    await page.reload();
    expect((await retried).postDataJSON()).toEqual(original);
    const result = page.getByRole('dialog', { name: /5 folds, par 5/ });
    await expect(result.getByRole('button', { name: 'Comment your result' })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('foldline:pending:t3_harness'))).toBeNull();
    expect(attempts).toBe(2);
  } finally {
    release();
  }
});

test('a saved local solve remains visible when initialization fails after a reload', async ({ page }) => {
  let connected = true;
  let canSave = false;
  await page.route('**/api/init', async (route) => {
    if (!connected) return route.abort();
    const response = await route.fetch();
    const init: InitResponse = await response.json();
    await route.fulfill({ response, json: { ...init, result: null, user: canSave ? init.user : { loggedIn: false, name: null } } });
  });
  let saves = 0;
  await page.route('**/api/attempt/complete', (route) => {
    saves++;
    return canSave ? route.continue() : route.abort();
  });

  await page.goto('/src/client/game.html');
  const first = page.waitForRequest('**/api/attempt/complete');
  await solveFixture(page);
  const original = (await first).postDataJSON();
  const result = page.getByRole('dialog', { name: /5 folds, par 5/ });
  await expect(result).toBeVisible();

  connected = false;
  await page.reload();
  await expect(result).toBeVisible();
  await expect(result.getByText('Your result is saved here. Reconnect to submit it.')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('foldline:pending:t3_harness') ?? 'null'))).toMatchObject(original);
  expect(saves).toBe(1);

  connected = true;
  canSave = true;
  const retried = page.waitForRequest('**/api/attempt/complete');
  await result.getByRole('button', { name: 'Reconnect' }).click();
  expect((await retried).postDataJSON()).toEqual(original);
  await expect(result.getByRole('button', { name: 'Comment your result' })).toBeVisible();
});

test('a stalled initial response cannot hide a saved solve', async ({ page }) => {
  const pending = {
    rev: harnessPuzzle('2026-11-19').post.r,
    moves: [[1, 0], [1, 90], [2, -90], [3, 0], [4, -90]],
    clientMs: 5_000,
    folds: 5,
  };
  await page.addInitScript((solve) => {
    localStorage.setItem('foldline:pending:t3_harness', JSON.stringify(solve));
  }, pending);
  let release!: () => void;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/api/init', async (route) => {
    await hold;
    await route.abort().catch(() => undefined);
  });

  try {
    const started = page.waitForRequest('**/api/init');
    await page.goto('/src/client/game.html', { waitUntil: 'domcontentloaded' });
    await started;
    const result = page.getByRole('dialog', { name: /5 folds, par 5/ });
    await expect(result.getByRole('button', { name: 'Reconnect' })).toBeVisible({ timeout: 7_000 });
    expect(
      await page.evaluate(() => JSON.parse(localStorage.getItem('foldline:pending:t3_harness') ?? 'null'))
    ).toEqual(pending);
  } finally {
    release();
  }
});

test('undo shows its one-fold cost and the flip control shows which side is up', async ({ page }) => {
  await page.route('**/api/init', async (route) => {
    const response = await route.fetch();
    const init: InitResponse = await response.json();
    await route.fulfill({ response, json: { ...init, startedAt: null, result: null } });
  });
  await page.goto('/src/client/game.html');
  const undo = page.getByRole('button', { name: 'Undo last fold (costs one fold)' });
  await expect(undo).toContainText('Undo +1');
  const flip = page.getByRole('button', { name: 'Flip the view' });
  await expect(flip).toHaveAttribute('aria-pressed', 'false');
  await expect(flip).toContainText('Flip');
  await flip.click();
  await expect(flip).toHaveAttribute('aria-pressed', 'true');
  await expect(flip).toContainText('Front');
  await page.keyboard.press('v');
  await expect(flip).toHaveAttribute('aria-pressed', 'false');
  // The header must still fit a phone screen without horizontal scrolling.
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
