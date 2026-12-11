import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { fixture, resource, seedStorage, startNewGame, workersLeft } from './helpers';

test('autosparning: ladda om sidan och fortsätt med samma läge', async ({ page }) => {
  await seedStorage(page);
  await startNewGame(page, 'autosave');
  await page.getByTestId('site-workshop').click();
  await page.getByTestId('card-pick').locator('.card.affordable').first().click();
  await page.getByTestId('pick-confirm').click();
  const wood = await resource(page, 'wood');
  const left = await workersLeft(page);
  await page.reload();
  await page.getByTestId('menu-continue').click();
  expect(await resource(page, 'wood')).toBe(wood);
  expect(await workersLeft(page)).toBe(left);
  await expect(page.getByTestId('tableau').locator('.card')).toHaveCount(1);
});

test('sparade spel: lista, ladda, exportera, radera', async ({ page }) => {
  await seedStorage(page, { saves: [fixture('midgame'), fixture('finished')] });
  await page.goto('/');
  await page.getByTestId('menu-saves').click();
  await expect(page.getByTestId('save-item')).toHaveCount(2);
  const download = page.waitForEvent('download');
  await page.getByTestId('save-export').first().click();
  const file = await (await download).path();
  const json = JSON.parse(readFileSync(file!, 'utf8'));
  expect(json.format).toBe('kronika-save');
  await page.getByTestId('save-delete').first().click();
  await page.getByTestId('confirm-delete').click();
  await expect(page.getByTestId('save-item')).toHaveCount(1);
});

test('importera sparfil och avvisa trasig fil', async ({ page }) => {
  await seedStorage(page);
  await page.goto('/');
  await page.getByTestId('menu-saves').click();
  await page.getByTestId('import-input').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{oops') });
  await expect(page.getByTestId('toast')).toContainText('kunde inte läsas');
  await page.getByTestId('import-input').setInputFiles({ name: 'mid.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fixture('midgame'))) });
  await expect(page.getByTestId('save-item')).toHaveCount(1);
  await page.getByTestId('save-load').click();
  await expect(page.getByTestId('timeline').locator('.tl-pip.now')).toHaveText('7');
});

test('återställ tidigare läge', async ({ page }) => {
  await seedStorage(page, { saves: [fixture('midgame')] });
  await page.goto('/');
  await page.getByTestId('menu-saves').click();
  await page.getByTestId('save-restore').click();
  await page.getByTestId('restore-3').click();
  await expect(page.getByTestId('timeline').locator('.tl-pip.now')).toHaveText('3');
});

test('avslutat spel öppnar resultatsidan', async ({ page }) => {
  await seedStorage(page, { saves: [fixture('finished')] });
  await page.goto('/');
  await page.getByTestId('menu-saves').click();
  await page.getByTestId('save-load').click();
  await expect(page.getByTestId('result')).toBeVisible();
  await expect(page.getByTestId('score-table')).toBeVisible();
});
