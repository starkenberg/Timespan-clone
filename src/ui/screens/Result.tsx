import { useMemo } from 'react';
import { computeScore, TAGS, type GameState } from '../../engine';
import { t } from '../../i18n';
import { Icon } from '../art/Icons';
import { Scene } from '../art/Scene';
import { useApp } from '../context';
import { CardView } from '../components/CardView';
import { formatEvent } from '../components/logFormat';

export function ResultScreen({ state, name, seed, onNew, onMenu, onReplay, onBoard }: { state: GameState; name: string; seed: number; onNew: () => void; onMenu: () => void; onReplay: () => void; onBoard: () => void }) {
  const { engine, settings } = useApp();
  const sc = useMemo(() => computeScore(engine, state), [engine, state]);
  const rows: [string, number, string?][] = [
    [t('result.printed'), sc.printed],
    [t('result.endBonuses'), sc.endBonusTotal],
    [t('result.objectives'), sc.objectiveTotal],
    [t('result.cardEffects'), sc.cardEffects],
    [t('result.events'), sc.events],
    [t('result.starvation'), sc.starvation],
    [t('result.leftover', { n: sc.leftoverResources, per: engine.data.rules.leftoverPer }), sc.leftover],
  ];
  const key = useMemo(
    () =>
      state.log
        .filter((e) => ['EraChanged', 'ObjectiveScored', 'EventChecked', 'FolkGrown'].includes(e.t) || (e.t === 'UpkeepPaid' && e.missing > 0) || (e.t === 'CardBuilt' && engine.idx.card.get(e.cardId)!.type === 'monument'))
        .map((e) => formatEvent(e))
        .filter(Boolean) as { text: string; tone?: string }[],
    [state.log, engine],
  );
  const achieved = sc.objectives.filter((o) => o.achieved);
  const missed = sc.objectives.filter((o) => !o.achieved);
  return (
    <div className={`page result anim-${settings.animations}`} data-testid="result">
      <div className="paper wide">
        <header className="result-head">
          <div className={`rank-seal rank-${sc.rank}`} data-testid="rank">
            <Icon name="glory" size={44} />
            <span className="rank-total" data-testid="final-total">
              {sc.total}
            </span>
            <span className="rank-name">{t(`rank.${sc.rank}`)}</span>
          </div>
          <div>
            <h1>{t('result.title')}</h1>
            <p className="subtitle">{name}</p>
            <p className="muted">{t('result.seed', { seed })}</p>
          </div>
        </header>

        <div className="result-grid">
          <section>
            <h2>{t('result.breakdown')}</h2>
            <table className="score-table" data-testid="score-table">
              <tbody>
                {rows.map(([label, v]) => (
                  <tr key={label} className={v < 0 ? 'neg' : ''}>
                    <th>{label}</th>
                    <td>{v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0'}</td>
                  </tr>
                ))}
                <tr className="total">
                  <th>{t('result.total')}</th>
                  <td>{sc.total}</td>
                </tr>
              </tbody>
            </table>
            {sc.endBonuses.length > 0 && (
              <ul className="bonus-list">
                {sc.endBonuses.map((b) => (
                  <li key={b.cardId}>
                    {t(`card.${b.cardId}.name`)}: +{b.glory}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2>{t('result.achieved')}</h2>
            <ul className="obj-results">
              {achieved.map((o) => (
                <li key={o.era} className="good">
                  ✓ {t(`objectiveDef.${o.objectiveId}.name`)} ({t(`era.roman.${o.era}`)}) +{o.glory}
                </li>
              ))}
              {achieved.length === 0 && <li className="muted">–</li>}
            </ul>
            <h2>{t('result.missed')}</h2>
            <ul className="obj-results">
              {missed.map((o) => (
                <li key={o.era} className="bad">
                  ✗ {t(`objectiveDef.${o.objectiveId}.name`)} ({t(`era.roman.${o.era}`)})
                </li>
              ))}
              {missed.length === 0 && <li className="muted">–</li>}
            </ul>
            <h2>{t('result.civilization')}</h2>
            <p>
              {t('result.built', { n: state.player.built.length })} · {t('result.folk', { n: state.player.folk })}
            </p>
            <div className="tag-counts">
              {TAGS.map((tg) => (
                <span key={tg} className="tag-count">
                  <Icon name={tg} size={20} />
                  <b>{engine.count(state, { kind: 'tag', tag: tg })}</b>
                </span>
              ))}
            </div>
          </section>
          <section>
            <h2>{t('result.keyEvents')}</h2>
            <ol className="key-events">
              {key.map((k, i) => (
                <li key={i} className={k.tone ?? ''}>
                  {k.text}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section>
          <h2>{t('result.timeline')}</h2>
          <div className="result-timeline">
            {[1, 2, 3, 4].map((era) => (
              <div key={era} className={`rt-era era${era}`}>
                <div className="rt-head">
                  <Scene motif={['stonecircle', 'temple', 'aqueduct', 'cathedral'][era - 1]} era={era} />
                  <span>
                    {t(`era.roman.${era}`)} · {t(`era.${era}`)}
                  </span>
                </div>
                <div className="rt-cards">
                  {state.player.built
                    .filter((id) => engine.idx.card.get(id)!.era === era)
                    .map((id) => (
                      <CardView key={id} card={engine.idx.card.get(id)!} variant="mini" />
                    ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="row gap end">
          <button className="btn" onClick={onBoard}>
            {t('result.viewBoard')}
          </button>
          <button className="btn" onClick={onReplay} data-testid="result-replay">
            {t('result.replay')}
          </button>
          <button className="btn" onClick={onMenu} data-testid="result-menu">
            {t('result.toMenu')}
          </button>
          <button className="btn primary" onClick={onNew} data-testid="result-new">
            {t('result.newGame')}
          </button>
        </div>
      </div>
    </div>
  );
}
