import { expect, test } from '@playwright/test';
import { resource, seedStorage, startNewGame, workersLeft } from './helpers';

test.beforeEach(async ({ page }) => seedStorage(page));

test('spelstart: runda 1, tre arbetare, fem kort på marknaden, händelse och mål', async ({ page }) => {
  await startNewGame(page, 'start');
  await expect(page.getByTestId('timeline').locator('.tl-pip.now')).toHaveText('1');
  expect(await workersLeft(page)).toBe(3);
  await expect(page.getByTestId('market').locator('.card')).toHaveCount(5);
  await expect(page.getByTestId('event-card')).toBeVisible();
  for (const e of [1, 2, 3, 4]) await expect(page.getByTestId(`objective-${e}`)).toBeVisible();
});

test('placera arbetare, ångra och stängda platser', async ({ page }) => {
  await startNewGame(page, 'place');
  const blocked = await page.locator('.site.blocked').getAttribute('data-testid');
  const target = ['site-forest', 'site-quarry', 'site-fields', 'site-academy'].find((s) => s !== blocked)!;
  const res = { 'site-forest': 'wood', 'site-quarry': 'stone', 'site-fields': 'food', 'site-academy': 'knowledge' }[target]!;
  const before = await resource(page, res);
  await page.getByTestId(target).click();
  await expect.poll(() => resource(page, res)).toBe(before + 2);
  expect(await workersLeft(page)).toBe(2);
  await expect(page.getByTestId(target).locator('.slot.filled')).toHaveCount(1);
  await page.getByTestId('btn-undo').click();
  await expect.poll(() => resource(page, res)).toBe(before);
  expect(await workersLeft(page)).toBe(3);
  await expect(page.getByTestId('btn-undo')).toBeDisabled();
  // Stängd plats ger förklaring
  if (blocked) {
    await page.getByTestId(blocked).click({ force: true });
    await expect(page.getByTestId('toast')).toContainText('stängd');
  }
});

test('marknaden kräver val av råvara', async ({ page }) => {
  await startNewGame(page, 'market-x');
  const site = page.getByTestId('site-market');
  if (await site.evaluate((el) => el.classList.contains('blocked'))) test.skip();
  const gold = await resource(page, 'gold');
  const stone = await resource(page, 'stone');
  await site.click();
  await expect(page.getByTestId('market-choice')).toBeVisible();
  await page.getByTestId('choose-stone').click();
  await expect.poll(() => resource(page, 'gold')).toBe(gold + 1);
  expect(await resource(page, 'stone')).toBe(stone + 1);
});

test('bygga kort via Byggplatsen och kortdetalj', async ({ page }) => {
  await startNewGame(page, 'build');
  await page.getByTestId('site-workshop').click();
  await expect(page.getByTestId('card-pick')).toBeVisible();
  const affordable = page.getByTestId('card-pick').locator('.card.affordable').first();
  await affordable.click();
  await page.getByTestId('pick-confirm').click();
  await expect(page.getByTestId('tableau').locator('.card')).toHaveCount(1);
  await expect(page.getByTestId('market').locator('.card')).toHaveCount(4);
  // Kortdetalj från riket
  await page.getByTestId('tableau').locator('.card').first().click();
  await expect(page.getByTestId('card-detail')).toBeVisible();
  await expect(page.getByTestId('detail-build')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('card-detail')).toHaveCount(0);
});

test('kort som inte går att bygga visar orsak', async ({ page }) => {
  await startNewGame(page, 'reasons');
  // Lägg alla arbetare så att inget mer kan byggas
  for (const s of ['site-forest', 'site-fields', 'site-quarry', 'site-academy']) {
    if ((await workersLeft(page)) === 0) break;
    const el = page.getByTestId(s);
    if (await el.evaluate((e) => e.classList.contains('available'))) await el.click();
  }
  while ((await workersLeft(page)) > 0) {
    await page.locator('.site.available').first().click();
    if (await page.getByTestId('market-choice').isVisible()) await page.getByTestId('choose-food').click();
    if (await page.getByTestId('card-pick').isVisible()) {
      await page.getByTestId('card-pick').locator('.card.affordable').first().click();
      await page.getByTestId('pick-confirm').click();
    }
  }
  await page.getByTestId('market').locator('.card').first().click();
  await expect(page.getByTestId('detail-build')).toBeDisabled();
  await expect(page.getByTestId('card-detail').locator('.reason').first()).toContainText('arbetare');
});

test('avsluta rundan: bekräftelse, sammanfattning och nästa runda', async ({ page }) => {
  await seedStorage(page, { settings: { confirmEnd: true } });
  await startNewGame(page, 'endround');
  await page.getByTestId('btn-end-round').click();
  await expect(page.getByTestId('confirm')).toContainText('3 oplacerade');
  await page.getByTestId('confirm-ok').click();
  await expect(page.getByTestId('round-summary')).toBeVisible();
  await expect(page.getByTestId('round-summary')).toContainText('Vila');
  await page.getByTestId('summary-continue').click();
  await expect(page.getByTestId('timeline').locator('.tl-pip.now')).toHaveText('2');
  await expect(page.getByTestId('log')).toContainText('Runda 2 börjar');
});

test('kontextuell hjälp för resurser och symboler', async ({ page }) => {
  await startNewGame(page, 'help');
  await page.getByTestId('res-gold').click();
  await expect(page.getByTestId('help-modal')).toContainText('Guld');
  await page.keyboard.press('Escape');
  await page.getByTestId('tag-power').click();
  await expect(page.getByTestId('help-modal')).toContainText('Makt');
  await page.getByRole('button', { name: 'Regler och hjälp' }).click();
  await expect(page.locator('.rules-modal')).toBeVisible();
});

test('introduktion för nya spelare', async ({ page }) => {
  await startNewGame(page, 'tut', true);
  await expect(page.getByTestId('tutorial')).toBeVisible();
  for (let i = 0; i < 5; i++) await page.getByTestId('tut-next').click();
  await page.getByTestId('tut-done').click();
  await expect(page.getByTestId('tutorial')).toHaveCount(0);
});

test('menyknappen återgår till huvudmenyn och spelet kan fortsättas', async ({ page }) => {
  await startNewGame(page, 'leave');
  await page.getByTestId('site-workshop').isVisible();
  await page.getByTestId('btn-menu').click();
  await page.getByTestId('confirm-ok').click();
  await expect(page.getByTestId('main-menu')).toBeVisible();
  await page.getByTestId('menu-continue').click();
  await expect(page.getByTestId('game')).toBeVisible();
});
