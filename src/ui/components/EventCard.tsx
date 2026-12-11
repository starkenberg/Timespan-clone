import type { EventDef, EventOutcome, GameState } from '../../engine';
import { t } from '../../i18n';
import { Icon } from '../art/Icons';
import { Scene } from '../art/Scene';
import { conditionText, counterLabel } from '../format';
import { useApp } from '../context';
import { ResourceList } from './Tokens';

export function OutcomeView({ o }: { o: EventOutcome }) {
  return (
    <span className="outcome">
      {o.gain && <ResourceList res={o.gain} sign="+" size={17} />}
      {o.lose && <ResourceList res={o.lose} sign="−" size={17} className="loss" />}
      {o.glory ? (
        <span className={`res-chip ${o.glory < 0 ? 'loss' : ''}`}>
          <b>{o.glory > 0 ? `+${o.glory}` : `−${-o.glory}`}</b>
          <Icon name="glory" size={17} />
        </span>
      ) : null}
    </span>
  );
}

export function EventDetails({ ev, state }: { ev: EventDef; state?: GameState }) {
  const { engine } = useApp();
  return (
    <div className="event-details">
      <div className="ev-row">
        <Icon name="blocked" size={18} />
        <span className="ev-label">{t('outcome.blocks')}:</span>
        <span>{ev.blocks.map((b) => t(`site.${b}`)).join(', ')}</span>
      </div>
      {ev.immediate && (
        <div className="ev-row">
          <Icon name="event" size={18} />
          <span className="ev-label">{t('outcome.immediate')}:</span>
          <OutcomeView o={ev.immediate} />
          {ev.immediate.gloryPer && (
            <span>
              {t('outcome.gloryPer', { glory: ev.immediate.gloryPer.glory, counter: counterLabel(ev.immediate.gloryPer.counter, false) })}
            </span>
          )}
        </div>
      )}
      {ev.check && (
        <div className="ev-check">
          <div className="ev-row">
            <Icon name="harvest" size={18} />
            <span className="ev-label">{t('outcome.check')}:</span>
            <span>{conditionText(ev.check.condition)}</span>
            {state && <span className="progress">({t('condition.current', { n: engine.count(state, ev.check.condition.counter) })})</span>}
          </div>
          {ev.check.pass && (
            <div className="ev-row sub">
              <span className="ev-label pass">{t('outcome.pass')}:</span>
              <OutcomeView o={ev.check.pass} />
            </div>
          )}
          {ev.check.fail && (
            <div className="ev-row sub">
              <span className="ev-label fail">{t('outcome.fail')}:</span>
              <OutcomeView o={ev.check.fail} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function EventCard({ eventId, state }: { eventId: string; state?: GameState }) {
  const { engine } = useApp();
  const ev = engine.idx.event.get(eventId)!;
  const willPass = ev.check && state ? engine.conditionMet(state, ev.check.condition) : null;
  return (
    <article className="event-card" data-testid="event-card" style={{ ['--era' as string]: `var(--era${ev.era})` }}>
      <div className="event-art">
        <Scene motif={ev.art} era={ev.era} />
        <span className="event-kicker">{t('hud.event')}</span>
      </div>
      <h3>{t(`event.${ev.id}.name`)}</h3>
      <p className="flavor">{t(`event.${ev.id}.flavor`)}</p>
      <EventDetails ev={ev} state={state} />
      {willPass !== null && (
        <div className={`check-status ${willPass ? 'pass' : 'fail'}`}>
          {willPass ? `✓ ${t('outcome.pass')}` : `✗ ${t('outcome.fail')}`} — {t('outcome.pending').toLowerCase()}
        </div>
      )}
    </article>
  );
}
