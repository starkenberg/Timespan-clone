import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';

export function fixture(name: string) {
  return JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), 'utf8'));
}

/** Lägger in en sparfil och inställningar innan sidan laddas. */
export async function seedStorage(page: Page, opts: { saves?: unknown[]; settings?: Record<string, unknown> } = {}) {
  await page.addInitScript(
    ([saves, settings]) => {
      const key = `__seeded:${JSON.stringify(settings)}:${(saves as unknown[]).length}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
      localStorage.clear();
      for (const s of saves as { id: string }[]) localStorage.setItem(`kronika.save.${s.id}`, JSON.stringify(s));
      localStorage.setItem('kronika.settings', JSON.stringify({ tutorialSeen: true, animations: 'off', confirmBuild: false, confirmEnd: false, ...(settings as object) }));
    },
    [opts.saves ?? [], opts.settings ?? {}] as const,
  );
}

export async function startNewGame(page: Page, seed = 'e2e', tutorial = false) {
  await page.goto('/');
  await page.getByTestId('menu-new').click();
  await page.getByTestId('input-seed').fill(seed);
  const tut = page.getByTestId('input-tutorial');
  if ((await tut.isChecked()) !== tutorial) await tut.click();
  await page.getByTestId('start-game').click();
  await expect(page.getByTestId('game')).toBeVisible();
}

export async function resource(page: Page, r: string): Promise<number> {
  return Number(await page.getByTestId(`res-${r}`).locator('.amount').innerText());
}

export async function workersLeft(page: Page): Promise<number> {
  const txt = await page.getByTestId('workers').locator('.big').innerText();
  return Number(txt.split('/')[0]);
}
