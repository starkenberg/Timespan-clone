import type { Era, GameState } from '../../engine';
import { t } from '../../i18n';
import { Icon } from '../art/Icons';
import { Scene } from '../art/Scene';
import { conditionText } from '../format';
import { useApp } from '../context';

export function ObjectiveCard({ era, state, compact }: { era: Era; state: GameState; compact?: boolean }) {
  const { engine } = useApp();
  const id = state.objectives[era];
  const o = engine.idx.objective.get(id)!;
  const result = state.objectiveResults[era];
  const status = result === true ? 'achieved' : result === false ? 'missed' : era === state.era ? 'active' : 'upcoming';
  const n = engine.count(state, o.condition.counter);
  const met = n >= o.condition.min;
  return (
    <article className={`objective ${status} ${compact ? 'compact' : ''}`} data-testid={`objective-${era}`} title={`${t(`objectiveDef.${id}.name`)}: ${conditionText(o.condition)}`}>
      <div className="obj-art">
        <Scene motif={o.art} era={era} />
        <span className="obj-era">{t(`era.roman.${era}`)}</span>
      </div>
      <div className="obj-body">
        <h4>{t(`objectiveDef.${id}.name`)}</h4>
        <p>{conditionText(o.condition)}</p>
        <div className="obj-foot">
          <span className="res-chip">
            <b>{o.glory}</b>
            <Icon name="glory" size={15} />
          </span>
          <span className={`obj-status ${status} ${status === 'active' && met ? 'met' : ''}`}>
            {status === 'active' || status === 'upcoming' ? `${n}/${o.condition.min}` : ''} {t(`objective.${status}`)}
          </span>
        </div>
      </div>
    </article>
  );
}
