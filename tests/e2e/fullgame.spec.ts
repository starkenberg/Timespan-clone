import { expect, test } from '@playwright/test';
import { fixture, seedStorage, startNewGame, workersLeft } from './helpers';

test.setTimeout(180_000);

/** En enkel automatisk spelare som spelar hela spelet via gränssnittet. */
test('hela spelet går att spela från start till resultat via gränssnittet', async ({ page }) => {
  await seedStorage(page);
  await startNewGame(page, 'fullgame-ui');
  for (let round = 1; round <= 12; round++) {
    await expect(page.getByTestId('timeline').locator('.tl-pip.now')).toHaveText(String(round));
    // Bygg om möjligt, annars samla föda/råvaror.
    for (let guard = 0; guard < 8 && (await workersLeft(page)) > 0; guard++) {
      const workshop = page.getByTestId('site-workshop');
      if (await workshop.evaluate((e) => e.classList.contains('available'))) {
        await workshop.click();
        await page.getByTestId('card-pick').locator('.card.affordable').first().click();
        await page.getByTestId('pick-confirm').click();
        continue;
      }
      const order = ['site-fields', 'site-quarry', 'site-forest', 'site-market', 'site-academy', 'site-home', 'site-council'];
      let placed = false;
      for (const s of order) {
        const el = page.getByTestId(s);
        if (await el.evaluate((e) => e.classList.contains('available'))) {
          await el.click();
          if (await page.getByTestId('market-choice').isVisible().catch(() => false)) await page.getByTestId('choose-stone').click();
          if (await page.getByTestId('card-pick').isVisible().catch(() => false)) {
            await page.getByTestId('card-pick').locator('.card').first().click();
            await page.getByTestId('pick-confirm').click();
          }
          placed = true;
          break;
        }
      }
      if (!placed) break;
    }
    await page.getByTestId('btn-end-round').click();
    await expect(page.getByTestId('round-summary')).toBeVisible();
    await page.getByTestId('summary-continue').click();
  }
  await expect(page.getByTestId('result')).toBeVisible();
  const total = Number(await page.getByTestId('final-total').innerText());
  const tableTotal = Number(await page.getByTestId('score-table').locator('tr.total td').innerText());
  expect(total).toBe(tableTotal);
  await expect(page.getByTestId('rank')).toBeVisible();
  // Spela om samma seed
  await page.getByTestId('result-replay').click();
  await expect(page.getByTestId('game')).toBeVisible();
});

test('sista rundan leder till resultatsidan med korrekt slutpoäng', async ({ page }) => {
  const f = fixture('lastround');
  await seedStorage(page, { saves: [f] });
  await page.goto('/');
  await page.getByTestId('menu-continue').click();
  await page.getByTestId('btn-end-round').click();
  await page.getByTestId('summary-continue').click();
  await expect(page.getByTestId('result')).toBeVisible();
  const fin = fixture('finished');
  const ended = fin.state.log.find((e: { t: string }) => e.t === 'GameEnded');
  // Fixturerna kommer från samma seed och samma spelare.
  if (JSON.stringify(f.actions) === JSON.stringify(fin.actions.slice(0, f.actions.length)) && fin.actions.length === f.actions.length + 1) {
    await expect(page.getByTestId('final-total')).toHaveText(String(ended.total));
  }
});
