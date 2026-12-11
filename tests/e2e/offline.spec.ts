import { expect, test } from '@playwright/test';
import { seedStorage } from './helpers';

test('spelet fungerar offline efter första laddningen', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  await seedStorage(page);
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // Vänta tills service workern styr sidan och förcachningen är klar.
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).length)).toBeGreaterThan(0);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('main-menu')).toBeVisible();
  await page.getByTestId('menu-new').click();
  await page.getByTestId('start-game').click();
  await expect(page.getByTestId('game')).toBeVisible();
  await expect(page.locator('.card').first()).toBeVisible();
  await context.setOffline(false);
});
