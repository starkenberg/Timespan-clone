// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { engine } from '../../src/engine';
import { AppContext, type AppServices } from '../../src/ui/context';
import { CardView } from '../../src/ui/components/CardView';
import { EffectList } from '../../src/ui/components/Effects';
import { EventCard } from '../../src/ui/components/EventCard';
import { SiteTile } from '../../src/ui/components/SiteTile';
import { SaveStore } from '../../src/persistence/saves';
import { MemoryStore } from '../../src/persistence/storage';
import { DEFAULT_SETTINGS } from '../../src/app/settings';

afterEach(cleanup);

function wrap(ui: React.ReactNode) {
  const services: AppServices = {
    engine,
    saves: new SaveStore(new MemoryStore(), engine),
    settings: DEFAULT_SETTINGS,
    updateSettings: vi.fn(),
    showHelp: vi.fn(),
    toast: vi.fn(),
  };
  return { services, ...render(<AppContext.Provider value={services}>{ui}</AppContext.Provider>) };
}

describe('komponenter', () => {
  it('kort visar namn, Ära, typ och effekter från datan', () => {
    const card = engine.idx.card.get('c203')!;
    wrap(<CardView card={card} />);
    expect(screen.getByText('Skrivtecknen')).toBeTruthy();
    expect(screen.getByText('Teknologi')).toBeTruthy();
    expect(screen.getByText(/Vid spelslut: 1 Ära per Lärdom-symbol/)).toBeTruthy();
  });
  it('effekttexter för alla kort genereras utan saknade nycklar', () => {
    for (const card of engine.data.cards) {
      const { container, unmount } = wrap(<EffectList card={card} />);
      expect(container.textContent).not.toMatch(/effect\.|counter\.|cardType/);
      unmount();
    }
  });
  it('händelsekort visar stängd plats och prövning', () => {
    const s = engine.newGame(1);
    wrap(<EventCard eventId="e202" state={s} />);
    expect(screen.getByText('Plundrare')).toBeTruthy();
    expect(screen.getByText(/Minst 2 Makt-symboler/)).toBeTruthy();
  });
  it('plats: klick anropar callback och stängd plats förklaras', () => {
    const s = { ...engine.newGame(1), currentEvent: 'e101' };
    const onSelect = vi.fn();
    wrap(<SiteTile site={engine.idx.site.get('fields')!} state={s} onSelect={onSelect} />);
    const btn = screen.getByTestId('site-fields');
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    expect(btn.getAttribute('data-tip')).toMatch(/stängd/);
    fireEvent.click(btn);
    expect(onSelect).toHaveBeenCalled();
  });
});
