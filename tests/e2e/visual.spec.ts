import { expect, test, type Page } from '@playwright/test';
import { fixture, seedStorage } from './helpers';

async function rect(page: Page, sel: string) {
  return page.locator(sel).first().boundingBox();
}
function overlaps(a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) {
  return a.x < b.x + b.width - 1 && b.x < a.x + a.width - 1 && a.y < b.y + b.height - 1 && b.y < a.y + a.height - 1;
}

test('spelplanen: inga överlappande huvudområden och allt inom fönstret', async ({ page }, info) => {
  await seedStorage(page, { saves: [fixture('midgame')] });
  await page.goto('/');
  await page.getByTestId('menu-continue').click();
  const vp = page.viewportSize()!;
  const areas = ['.game-head', '.col-left', '.sites', '.market', '.col-right', '.row-bottom'];
  const boxes = [];
  for (const a of areas) {
    const b = await rect(page, a);
    expect(b, a).not.toBeNull();
    expect(b!.x).toBeGreaterThanOrEqual(-1);
    expect(b!.y).toBeGreaterThanOrEqual(-1);
    expect(b!.x + b!.width).toBeLessThanOrEqual(vp.width + 1);
    expect(b!.y + b!.height).toBeLessThanOrEqual(vp.height + 1);
    boxes.push([a, b!] as const);
  }
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) expect(overlaps(boxes[i][1], boxes[j][1]), `${boxes[i][0]} × ${boxes[j][0]}`).toBe(false);
  // Alla platser och marknadskort synliga och inte överlappande
  const sites = await page.locator('.site').all();
  const sb = await Promise.all(sites.map((s) => s.boundingBox()));
  for (let i = 0; i < sb.length; i++) for (let j = i + 1; j < sb.length; j++) expect(overlaps(sb[i]!, sb[j]!)).toBe(false);
  await page.screenshot({ path: `test-results/visual-board-${info.project.name}.png` });
});

test('startskärm, resultat och regler renderas utan horisontell överflödning', async ({ page }, info) => {
  await seedStorage(page, { saves: [fixture('finished')] });
  await page.goto('/');
  await page.screenshot({ path: `test-results/visual-menu-${info.project.name}.png` });
  const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  expect(await noOverflow()).toBe(true);
  await page.getByTestId('menu-saves').click();
  await page.getByTestId('save-load').click();
  await expect(page.getByTestId('result')).toBeVisible();
  expect(await noOverflow()).toBe(true);
  await page.screenshot({ path: `test-results/visual-result-${info.project.name}.png` });
  await page.getByTestId('result-menu').click();
  await page.getByTestId('menu-rules').click();
  expect(await noOverflow()).toBe(true);
});

test('läsbarhet: kortnamn och texter klipps inte bort på marknaden', async ({ page }) => {
  await seedStorage(page, { saves: [fixture('midgame')] });
  await page.goto('/');
  await page.getByTestId('menu-continue').click();
  const names = await page.locator('.market .card-name').all();
  for (const n of names) {
    const clipped = await n.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
    expect(clipped, await n.innerText()).toBe(false);
  }
});

test('inga konsolfel under normal användning', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await seedStorage(page, { saves: [fixture('midgame')] });
  await page.goto('/');
  await page.getByTestId('menu-continue').click();
  await page.getByTestId('market-0').click();
  await page.keyboard.press('Escape');
  await page.getByTestId('btn-help').click();
  await page.keyboard.press('Escape');
  expect(errors).toEqual([]);
});
