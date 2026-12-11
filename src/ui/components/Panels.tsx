import { useEffect, useMemo, useRef, useState } from 'react';
import { computeScore, RESOURCES, TAGS, type GameState, type Resource } from '../../engine';
import { t } from '../../i18n';
import { Icon } from '../art/Icons';
import { useApp } from '../context';
import { CardView } from './CardView';
import { formatEvent } from './logFormat';
import { ResourceList } from './Tokens';

/** Resurser med flytande +/− vid förändring. */
export function ResourcePanel({ state }: { state: GameState }) {
  const { showHelp } = useApp();
  const prev = useRef(state.player.resources);
  const [deltas, setDeltas] = useState<{ r: Resource; d: number; k: number }[]>([]);
  useEffect(() => {
    const p = prev.current;
    const next: { r: Resource; d: number; k: number }[] = [];
    for (const r of RESOURCES) {
      const d = state.player.resources[r] - p[r];
      if (d !== 0) next.push({ r, d, k: Math.random() });
    }
    prev.current = state.player.resources;
    if (next.length) {
      setDeltas(next);
      const id = setTimeout(() => setDeltas([]), 1400);
      return () => clearTimeout(id);
    }
  }, [state.player.resources]);
  return (
    <div className="resource-panel" data-testid="resources">
      {RESOURCES.map((r) => {
        const d = deltas.find((x) => x.r === r);
        return (
          <button key={r} type="button" className={`resource ${d ? (d.d > 0 ? 'up' : 'down') : ''}`} onClick={() => showHelp({ kind: 'resource', id: r })} title={t(`resourceHelp.${r}`)} data-testid={`res-${r}`}>
            <Icon name={r} size={30} />
            <span className="amount">{state.player.resources[r]}</span>
            <span className="label">{t(`resource.${r}`)}</span>
            {d && (
              <span key={d.k} className={`delta ${d.d > 0 ? 'up' : 'down'}`}>
                {d.d > 0 ? `+${d.d}` : `−${-d.d}`}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function FolkPanel({ state }: { state: GameState }) {
  const { engine, showHelp } = useApp();
  const need = engine.upkeepNeed(state);
  const prod = engine.productionPreview(state);
  const score = useMemo(() => computeScore(engine, state), [engine, state]);
  const short = need > state.player.resources.food + prod.food + state.player.available;
  return (
    <div className="folk-panel">
      <div className="stat glory-stat" title={t('hud.gloryHint')} data-testid="glory">
        <Icon name="glory" size={34} />
        <div>
          <span className="big">{score.total}</span>
          <span className="label">{t('hud.gloryNow')}</span>
        </div>
      </div>
      <button type="button" className="stat" onClick={() => showHelp({ kind: 'resource', id: 'folk' })} title={t('resourceHelp.folk')} data-testid="workers">
        <Icon name="folk" size={30} />
        <div>
          <span className="big">
            {state.player.available}
            <small>/{state.player.folk}</small>
          </span>
          <span className="label">{t('hud.workers')}</span>
        </div>
      </button>
      <button type="button" className={`stat ${short ? 'warn' : ''}`} onClick={() => showHelp({ kind: 'phase', id: 'upkeep' })} title={t('hud.upkeepHint')} data-testid="upkeep">
        <Icon name="upkeep" size={30} />
        <div>
          <span className="big">−{need}</span>
          <span className="label">{t('hud.upkeep')}</span>
        </div>
      </button>
      <button type="button" className="stat wide" onClick={() => showHelp({ kind: 'phase', id: 'harvest' })} title={t('hud.productionHint')}>
        <Icon name="harvest" size={30} />
        <div>
          <span className="prod">{RESOURCES.some((r) => prod[r] > 0) ? <ResourceList res={prod} sign="+" size={17} /> : <em>–</em>}</span>
          <span className="label">{t('hud.production')}</span>
        </div>
      </button>
    </div>
  );
}

export function Timeline({ state }: { state: GameState }) {
  return (
    <ol className="timeline" aria-label={t('hud.timeline')} data-testid="timeline">
      {[1, 2, 3, 4].map((era) => (
        <li key={era} className={`tl-era era${era} ${era === state.era ? 'current' : ''} ${era < state.era || state.phase === 'gameOver' ? 'past' : ''}`}>
          <span className="tl-name">
            {t(`era.roman.${era}`)} · {t(`era.${era}`)}
          </span>
          <span className="tl-rounds">
            {[1, 2, 3].map((i) => {
              const r = (era - 1) * 3 + i;
              const cls = r < state.round || state.phase === 'gameOver' ? 'done' : r === state.round ? 'now' : '';
              return <span key={r} className={`tl-pip ${cls}`} title={`${t('hud.round')} ${r}`} aria-current={cls === 'now' ? 'step' : undefined}>{r}</span>;
            })}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function LogPanel({ state }: { state: GameState }) {
  const items = useMemo(() => {
    const out: { text: string; tone?: string; i: number }[] = [];
    state.log.forEach((e, i) => {
      const f = formatEvent(e);
      if (f) out.push({ ...f, i });
    });
    return out.reverse().slice(0, 160);
  }, [state.log]);
  return (
    <div className="log-panel" data-testid="log">
      <ol>
        {items.map((it) => (
          <li key={it.i} className={it.tone ?? ''}>
            {it.text}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Tableau({ state, onCard }: { state: GameState; onCard: (id: string) => void }) {
  const { engine, showHelp } = useApp();
  const byEra = [1, 2, 3, 4].map((era) => state.player.built.filter((id) => engine.idx.card.get(id)!.era === era));
  return (
    <section className="tableau" aria-label={t('hud.civilization')} data-testid="tableau">
      <header>
        <h2>{t('hud.civilization')}</h2>
        <div className="tag-counts">
          {TAGS.map((tg) => (
            <button key={tg} type="button" className="tag-count" onClick={() => showHelp({ kind: 'tag', id: tg })} title={t(`tag.${tg}`)} data-testid={`tag-${tg}`}>
              <Icon name={tg} size={20} />
              <b>{engine.count(state, { kind: 'tag', tag: tg })}</b>
            </button>
          ))}
        </div>
      </header>
      {state.player.built.length === 0 ? (
        <p className="empty">{t('hud.civEmpty')}</p>
      ) : (
        <div className="tableau-eras">
          {byEra.map((ids, i) =>
            ids.length ? (
              <div key={i} className={`tableau-era era${i + 1}`}>
                <span className="tableau-era-label">{t(`era.roman.${i + 1}`)}</span>
                <div className="tableau-cards">
                  {ids.map((id) => (
                    <CardView key={id} card={engine.idx.card.get(id)!} variant="mini" onClick={() => onCard(id)} testId={`built-${id}`} />
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </div>
      )}
    </section>
  );
}
