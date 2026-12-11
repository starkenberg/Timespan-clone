import { expect, test } from '@playwright/test';
import { seedStorage } from './helpers';

test.beforeEach(async ({ page }) => seedStorage(page));

test('startskärmen visar alla val', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Krönika' })).toBeVisible();
  for (const id of ['menu-new', 'menu-saves', 'menu-rules', 'menu-settings']) await expect(page.getByTestId(id)).toBeVisible();
  await expect(page.getByTestId('menu-continue')).toHaveCount(0);
});

test('regler och hjälp – alla flikar', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('menu-rules').click();
  for (const tab of ['overview', 'round', 'sites', 'cards', 'resources', 'events', 'objectives', 'scoring', 'allCards']) {
    await page.getByTestId(`tab-${tab}`).click();
    await expect(page.getByTestId(`tab-${tab}`)).toHaveAttribute('aria-selected', 'true');
  }
  await expect(page.getByTestId('gallery').locator('.card')).toHaveCount(48);
  await page.getByTestId('gallery').locator('.card').first().click();
  await expect(page.locator('.card-large')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByTestId('rules-back').click();
  await expect(page.getByTestId('main-menu')).toBeVisible();
});

test('inställningar sparas', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('menu-settings').click();
  await page.getByTestId('set-animations-reduced').click();
  await page.getByTestId('set-textSize-large').click();
  await expect(page.locator('html')).toHaveAttribute('data-anim', 'reduced');
  await expect(page.locator('html')).toHaveAttribute('data-text', 'large');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-anim', 'reduced');
  await page.getByTestId('menu-settings').click();
  await expect(page.getByTestId('set-animations-reduced')).toHaveAttribute('aria-pressed', 'true');
});

test('nytt spel – tillbaka-knapp', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('menu-new').click();
  await expect(page.getByTestId('new-game')).toBeVisible();
  await page.getByRole('button', { name: 'Tillbaka' }).click();
  await expect(page.getByTestId('main-menu')).toBeVisible();
});
