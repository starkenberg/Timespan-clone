import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { IllegalActionError, type BasicResource, type Era, type GameAction, type GameEvent, type SiteId } from '../../engine';
import type { GameSession } from '../../app/session';
import { t } from '../../i18n';
import { Icon } from '../art/Icons';
import { useApp } from '../context';
import { CardView } from '../components/CardView';
import { EventCard } from '../components/EventCard';
import { CardDetailModal, CardPickModal, ConfirmModal, EraBanner, MarketChoiceModal, RoundSummaryModal, Tutorial } from '../components/GameDialogs';
import { ObjectiveCard } from '../components/ObjectiveCard';
import { FolkPanel, LogPanel, ResourcePanel, Tableau, Timeline } from '../components/Panels';
import { SiteTile } from '../components/SiteTile';

const STAGE_W = 1440;
const STAGE_H = 900;

/** Skalar en spelplan med fast storlek till fönstret – inga överlapp på någon skärm. */
function useStageScale() {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return scale;
}

type Dialog =
  | { kind: 'card'; id: string }
  | { kind: 'market' }
  | { kind: 'pick'; mode: 'build' | 'reserve'; preselect?: string }
  | { kind: 'confirmEnd' }
  | { kind: 'confirmBuild'; id: string }
  | { kind: 'summary'; events: GameEvent[] }
  | { kind: 'era'; era: Era }
  | { kind: 'tutorial' }
  | { kind: 'leave' }
  | null;

export function GameScreen({ session, onExit, onFinished, showTutorial }: { session: GameSession; onExit: () => void; onFinished: () => void; showTutorial: boolean }) {
  const { engine, settings, toast, showHelp, updateSettings } = useApp();
  const state = useSyncExternalStore(
    useCallback((cb) => session.subscribe(cb), [session]),
    () => session.state,
  );
  const scale = useStageScale();
  const [dialog, setDialog] = useState<Dialog>(showTutorial ? { kind: 'tutorial' } : null);
  const [flash, setFlash] = useState<string | null>(null);
  const prevBuilt = useRef(state.player.built.length);
  const [newCard, setNewCard] = useState<string | null>(null);

  useEffect(() => {
    if (state.player.built.length > prevBuilt.current) {
      const id = state.player.built.at(-1)!;
      setNewCard(id);
      const tm = setTimeout(() => setNewCard(null), 1600);
      prevBuilt.current = state.player.built.length;
      return () => clearTimeout(tm);
    }
    prevBuilt.current = state.player.built.length;
  }, [state.player.built]);

  useEffect(() => {
    if (session.saveError) toast(t('error.saveFailed', { error: session.saveError }), 'error');
  }, [state, session, toast]);

  const run = (action: GameAction): GameEvent[] | null => {
    try {
      const ev = session.dispatch(action);
      if (action.type === 'PLACE_WORKER') {
        setFlash(action.site);
        setTimeout(() => setFlash(null), 700);
      }
      return ev;
    } catch (e) {
      if (e instanceof IllegalActionError) toast(t(`reason.${e.reason}`, e.params), 'warn');
      else throw e;
      return null;
    }
  };

  const endRound = () => {
    setDialog(null);
    const events = run({ type: 'END_WORK' });
    if (events) setDialog({ kind: 'summary', events });
  };

  const afterSummary = (events: GameEvent[]) => {
    if (session.state.phase === 'gameOver') {
      setDialog(null);
      onFinished();
      return;
    }
    const era = events.find((e) => e.t === 'EraChanged');
    if (era && era.t === 'EraChanged' && settings.animations !== 'off') setDialog({ kind: 'era', era: era.era });
    else setDialog(null);
  };

  const onSite = (site: SiteId) => {
    const st = engine.siteStatus(state, site);
    if (!st.ok) {
      toast(t(`reason.${st.reason}`, st.params), 'warn');
      return;
    }
    const kind = engine.idx.site.get(site)!.action.kind;
    if (kind === 'market') setDialog({ kind: 'market' });
    else if (kind === 'build') setDialog({ kind: 'pick', mode: 'build' });
    else if (kind === 'reserve') setDialog({ kind: 'pick', mode: 'reserve' });
    else run({ type: 'PLACE_WORKER', site });
  };

  const build = (id: string) => {
    if (settings.confirmBuild && dialog?.kind !== 'confirmBuild') {
      setDialog({ kind: 'confirmBuild', id });
      return;
    }
    setDialog(null);
    run({ type: 'PLACE_WORKER', site: 'workshop', cardId: id });
  };
  const reserve = (id: string) => {
    setDialog(null);
    run({ type: 'PLACE_WORKER', site: 'council', cardId: id });
  };

  const onEndClick = () => {
    if (state.player.available > 0 && settings.confirmEnd) setDialog({ kind: 'confirmEnd' });
    else endRound();
  };

  // Tangentbordsgenvägar: Ctrl/Cmd+Z ångra.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !dialog) {
        e.preventDefault();
        if (session.canUndo()) session.undo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, dialog]);

  const discardNext = state.market.find((c) => c !== null);

  return (
    <div className="stage-wrap">
      <div className="stage" style={{ width: STAGE_W, height: STAGE_H, transform: `translate(-50%, -50%) scale(${scale})` }} data-testid="game">
        <header className="game-head">
          <div className="brand">
            <span className="brand-mark">K</span>
            <div>
              <h1>{t('app.title')}</h1>
              <span className="brand-sub">{session.name}</span>
            </div>
          </div>
          <Timeline state={state} />
          <div className="head-actions">
            <button className="btn ghost" onClick={() => showHelp({ kind: 'phase', id: 'work' })} data-testid="btn-help">
              ? {t('hud.help')}
            </button>
            <button className="btn ghost" onClick={() => setDialog({ kind: 'leave' })} data-testid="btn-menu">
              ☰ {t('hud.menu')}
            </button>
          </div>
        </header>

        <aside className="col-left">
          <div data-tut="event-card">{state.currentEvent && <EventCard eventId={state.currentEvent} state={state} />}</div>
          <section className="objectives" aria-label={t('hud.objectives')}>
            <h2>{t('hud.objectives')}</h2>
            {([1, 2, 3, 4] as Era[]).map((era) => (
              <ObjectiveCard key={era} era={era} state={state} compact />
            ))}
          </section>
        </aside>

        <main className="col-center">
          <section className="sites" data-tut="sites" aria-label={t('hud.sites')}>
            {engine.data.sites.map((s) => (
              <SiteTile key={s.id} site={s} state={state} onSelect={() => onSite(s.id)} highlight={flash === s.id} />
            ))}
          </section>
          <section className="market" data-tut="market" aria-label={t('hud.market')}>
            <header>
              <h2>{t('hud.market')}</h2>
              <span className="muted">{t('hud.marketHint')}</span>
              <span className="deck-count">{t('hud.deckLeft', { n: state.decks[state.era]?.length ?? 0 })}</span>
            </header>
            <div className="market-row" data-testid="market">
              {state.market.map((id, i) =>
                id ? (
                  <div key={id} className={`market-slot ${id === discardNext ? 'discard-next' : ''}`}>
                    <CardView
                      card={engine.idx.card.get(id)!}
                      cost={engine.cardCost(state, id)}
                      state={engine.canAffordCard(state, id) ? 'affordable' : 'unaffordable'}
                      onClick={() => setDialog({ kind: 'card', id })}
                      testId={`market-${i}`}
                    />
                    {id === discardNext && <span className="discard-tag">{t('hud.nextDiscard')}</span>}
                  </div>
                ) : (
                  <div key={`empty-${i}`} className="market-slot empty" aria-hidden />
                ),
              )}
            </div>
          </section>
        </main>

        <aside className="col-right">
          <ResourcePanel state={state} />
          <FolkPanel state={state} />
          <div className="turn-actions" data-tut="end-round">
            <button className="btn undo" onClick={() => session.undo()} disabled={!session.canUndo()} title={session.canUndo() ? t('hud.undoHint') : t('hud.undoNone')} data-testid="btn-undo">
              ↶ {t('hud.undo')}
            </button>
            {state.phase === 'gameOver' ? (
              <button className="btn primary end" onClick={onFinished} data-testid="btn-results">
                {t('roundSummary.toResults')}
              </button>
            ) : (
              <button className={`btn primary end ${state.player.available === 0 ? 'pulse' : ''}`} onClick={onEndClick} title={t('hud.endRoundHint')} data-testid="btn-end-round">
                {t('hud.endRound')}
              </button>
            )}
          </div>
          <section className="reserve" aria-label={t('hud.reserve')}>
            <h2>{t('hud.reserve')}</h2>
            <div className="reserve-row" data-testid="reserve">
              {[0, 1].map((i) => {
                const id = state.player.reserve[i];
                return id ? (
                  <CardView key={id} card={engine.idx.card.get(id)!} variant="mini" onClick={() => setDialog({ kind: 'card', id })} testId={`reserve-${i}`} />
                ) : (
                  <div key={i} className="reserve-empty">
                    <span>{t('hud.reserveEmpty')}</span>
                  </div>
                );
              })}
            </div>
          </section>
          <section className="log">
            <h2>{t('hud.log')}</h2>
            <LogPanel state={state} />
          </section>
        </aside>

        <div className="row-bottom" data-tut="tableau">
          <Tableau state={state} onCard={(id) => setDialog({ kind: 'card', id })} />
        </div>
        {newCard && (
          <div className="built-flourish" aria-live="polite">
            <Icon name="building" size={20} /> {t('log.CardBuilt', { card: t(`card.${newCard}.name`) })}
          </div>
        )}
      </div>

      {dialog?.kind === 'card' && (
        <CardDetailModal cardId={dialog.id} state={state} onClose={() => setDialog(null)} onBuild={build} onReserve={reserve} />
      )}
      {dialog?.kind === 'market' && (
        <MarketChoiceModal
          state={state}
          onClose={() => setDialog(null)}
          onChoose={(r: BasicResource) => {
            setDialog(null);
            run({ type: 'PLACE_WORKER', site: 'market', resource: r });
          }}
        />
      )}
      {dialog?.kind === 'pick' && (
        <CardPickModal mode={dialog.mode} state={state} onClose={() => setDialog(null)} onPick={(id) => (dialog.mode === 'build' ? build(id) : reserve(id))} />
      )}
      {dialog?.kind === 'confirmBuild' && (
        <ConfirmModal
          title={t('action.confirmBuildTitle', { name: t(`card.${dialog.id}.name`) })}
          text={t(`card.${dialog.id}.flavor`)}
          confirmLabel={t('action.build')}
          onClose={() => setDialog(null)}
          onConfirm={() => {
            setDialog(null);
            run({ type: 'PLACE_WORKER', site: 'workshop', cardId: dialog.id });
          }}
        />
      )}
      {dialog?.kind === 'confirmEnd' && (
        <ConfirmModal
          title={t('action.confirmEndTitle')}
          text={t('action.confirmEndText', { n: state.player.available, food: state.player.available * engine.data.rules.restFood })}
          confirmLabel={t('hud.endRound')}
          onClose={() => setDialog(null)}
          onConfirm={endRound}
        />
      )}
      {dialog?.kind === 'summary' && <RoundSummaryModal events={dialog.events} state={state} onContinue={() => afterSummary(dialog.events)} />}
      {dialog?.kind === 'era' && <EraBanner era={dialog.era} duration={settings.animations === 'reduced' ? 1200 : 2200} onDone={() => setDialog(null)} />}
      {dialog?.kind === 'tutorial' && (
        <Tutorial
          onDone={() => {
            setDialog(null);
            updateSettings({ tutorialSeen: true });
          }}
        />
      )}
      {dialog?.kind === 'leave' && <ConfirmModal title={t('confirm.leaveTitle')} text={t('confirm.leaveText')} confirmLabel={t('menu.mainMenu')} onClose={() => setDialog(null)} onConfirm={onExit} />}
    </div>
  );
}
