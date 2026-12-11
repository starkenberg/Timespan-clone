import { useEffect, useState } from 'react';
import { BASIC_RESOURCES, type BasicResource, type GameEvent, type GameState, type Resource, type ValidationResult } from '../../engine';
import { t, tRaw } from '../../i18n';
import { Icon } from '../art/Icons';
import { Scene } from '../art/Scene';
import { useApp } from '../context';
import { CardView } from './CardView';
import { EventDetails } from './EventCard';
import { Modal } from './Modal';
import { ResourceList } from './Tokens';
import { sourceName } from './logFormat';

const reasonText = (v: ValidationResult) => (v.ok ? '' : t(`reason.${v.reason}`, v.params));

/** Detaljvy för ett kort med möjliga handlingar. */
export function CardDetailModal({
  cardId,
  state,
  onClose,
  onBuild,
  onReserve,
}: {
  cardId: string;
  state: GameState;
  onClose: () => void;
  onBuild?: (id: string) => void;
  onReserve?: (id: string) => void;
}) {
  const { engine, showHelp } = useApp();
  const card = engine.idx.card.get(cardId)!;
  const inMarket = state.market.includes(cardId);
  const inReserve = state.player.reserve.includes(cardId);
  const built = state.player.built.includes(cardId);
  const cost = engine.cardCost(state, cardId);
  const pay = engine.paymentFor(state, cardId);
  const buildV = engine.validate(state, { type: 'PLACE_WORKER', site: 'workshop', cardId });
  const resV = engine.validate(state, { type: 'PLACE_WORKER', site: 'council', cardId });
  const goldSub = pay ? pay.gold - cost.gold : 0;
  return (
    <Modal onClose={onClose} title={t(`card.${cardId}.name`)} wide testId="card-detail">
      <div className="card-detail">
        <CardView card={card} variant="large" cost={cost} />
        <div className="card-explain">
          <p>
            <button className="link" onClick={() => showHelp({ kind: 'cardType', id: card.type })}>
              <Icon name={card.type} size={18} /> {t(`cardType.${card.type}`)}
            </button>{' '}
            · {t('era.label', { era: t(`era.roman.${card.era}`) })} – {t(`era.${card.era}`)}
          </p>
          <p className="muted">{t(`cardTypeHelp.${card.type}`)}</p>
          <h4>{t('help.symbols')}</h4>
          <div className="row gap">
            {card.tags.map((tg, i) => (
              <button key={i} className="link" onClick={() => showHelp({ kind: 'tag', id: tg })}>
                <Icon name={tg} size={20} /> {t(`tag.${tg}`)}
              </button>
            ))}
          </div>
          {!built && (
            <>
              <h4>{t('action.cost')}</h4>
              <ResourceList res={cost} size={22} />
              {pay && (
                <p className="pay-line">
                  {t('action.youPay')}: <ResourceList res={pay} size={18} />
                  {goldSub > 0 && <em> ({t('action.goldSubstitute', { n: goldSub })})</em>}
                </p>
              )}
            </>
          )}
          {(inMarket || inReserve) && state.phase === 'work' && (
            <div className="detail-actions">
              <div className="act">
                <button className="btn primary" disabled={!buildV.ok} onClick={() => onBuild?.(cardId)} data-testid="detail-build">
                  <Icon name="building" size={18} /> {t('action.build')}
                </button>
                {!buildV.ok && <span className="reason">{reasonText(buildV)}</span>}
              </div>
              {inMarket && (
                <div className="act">
                  <button className="btn" disabled={!resV.ok} onClick={() => onReserve?.(cardId)} data-testid="detail-reserve">
                    {t('action.reserve')}
                  </button>
                  {!resV.ok && <span className="reason">{reasonText(resV)}</span>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

export function MarketChoiceModal({ onChoose, onClose, state }: { onChoose: (r: BasicResource) => void; onClose: () => void; state: GameState }) {
  const { engine } = useApp();
  const bonus = state.player.built.flatMap((b) => engine.idx.card.get(b)!.effects).filter((e) => e.kind === 'siteBonus' && e.site === 'market');
  return (
    <Modal title={t('site.market')} onClose={onClose} testId="market-choice">
      <p>{t('action.chooseResource')}</p>
      <div className="choice-row">
        {BASIC_RESOURCES.map((r) => (
          <button key={r} className="choice-btn" onClick={() => onChoose(r)} data-testid={`choose-${r}`}>
            <Icon name={r} size={44} />
            <span>
              +1 {t(`resource.${r}`)} · +1 {t('resource.gold')}
            </span>
          </button>
        ))}
      </div>
      {bonus.length > 0 && <p className="muted">{bonus.map((b) => (b.kind === 'siteBonus' ? <ResourceList key={JSON.stringify(b)} res={b.gain} sign="+" size={16} /> : null))}</p>}
    </Modal>
  );
}

/** Välj kort för Byggplatsen eller Rådet. */
export function CardPickModal({ mode, state, onPick, onClose }: { mode: 'build' | 'reserve'; state: GameState; onPick: (id: string) => void; onClose: () => void }) {
  const { engine } = useApp();
  const ids = mode === 'build' ? [...state.market.filter(Boolean), ...state.player.reserve] : state.market.filter(Boolean);
  const site = mode === 'build' ? 'workshop' : 'council';
  const [sel, setSel] = useState<string | null>(null);
  const v = sel ? engine.validate(state, { type: 'PLACE_WORKER', site, cardId: sel }) : null;
  const pay = sel && mode === 'build' ? engine.paymentFor(state, sel) : null;
  return (
    <Modal
      title={t(mode === 'build' ? 'action.chooseBuild' : 'action.chooseReserve')}
      onClose={onClose}
      wide
      testId="card-pick"
      footer={
        <>
          {sel && v && !v.ok && <span className="reason">{reasonText(v)}</span>}
          {pay && (
            <span className="pay-line">
              {t('action.youPay')}: <ResourceList res={pay} size={18} />
            </span>
          )}
          <button className="btn" onClick={onClose}>
            {t('action.cancel')}
          </button>
          <button className="btn primary" disabled={!sel || !v?.ok} onClick={() => sel && onPick(sel)} data-testid="pick-confirm">
            {t(mode === 'build' ? 'action.build' : 'action.reserve')}
          </button>
        </>
      }
    >
      <div className="pick-grid">
        {ids.map((id) => {
          const card = engine.idx.card.get(id!)!;
          const ok = mode === 'reserve' || engine.canAffordCard(state, id!);
          return (
            <div key={id} className="pick-item">
              <CardView
                card={card}
                cost={engine.cardCost(state, id!)}
                state={ok ? 'affordable' : 'unaffordable'}
                selected={sel === id}
                onClick={() => setSel(id!)}
                badge={state.player.reserve.includes(id!) ? t('hud.reserve') : undefined}
                testId={`pick-${id}`}
              />
              <span className={`pick-status ${ok ? 'ok' : 'no'}`}>{ok ? t('action.canBuild') : t('action.cannotBuild')}</span>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

export function ConfirmModal({ title, text, onConfirm, onClose, confirmLabel }: { title: string; text: string; onConfirm: () => void; onClose: () => void; confirmLabel?: string }) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      testId="confirm"
      footer={
        <>
          <button className="btn" onClick={onClose}>
            {t('action.cancel')}
          </button>
          <button className="btn primary" onClick={onConfirm} data-autofocus data-testid="confirm-ok">
            {confirmLabel ?? t('action.confirm')}
          </button>
        </>
      }
    >
      <p>{text}</p>
    </Modal>
  );
}

/** Sammanfattning efter rundans slut, byggd enbart på motorns händelser. */
export function RoundSummaryModal({ events, state, onContinue }: { events: GameEvent[]; state: GameState; onContinue: () => void }) {
  const { engine } = useApp();
  const ended = events.find((e) => e.t === 'RoundEnded');
  const endIdx = events.findIndex((e) => e.t === 'RoundEnded');
  const before = events.slice(0, endIdx + 1);
  const after = events.slice(endIdx + 1);
  const sum = (filter: (e: GameEvent) => boolean) => {
    const out: Partial<Record<Resource, number>> = {};
    for (const e of before) if ((e.t === 'ResourceGained' || e.t === 'ResourceLost') && filter(e)) out[e.resource] = (out[e.resource] ?? 0) + e.amount;
    return out;
  };
  const rest = before.find((e) => e.t === 'WorkersRested');
  const production = sum((e) => e.t === 'ResourceGained' && e.source.startsWith('card:'));
  const check = before.find((e) => e.t === 'EventChecked');
  const checkGain = sum((e) => e.t === 'ResourceGained' && e.source.startsWith('event:'));
  const checkLoss = sum((e) => e.t === 'ResourceLost' && e.source.startsWith('event:'));
  const checkGlory = before.filter((e) => e.t === 'GloryChanged' && e.source.startsWith('event:')).reduce((n, e) => n + (e.t === 'GloryChanged' ? e.amount : 0), 0);
  const upkeep = before.find((e) => e.t === 'UpkeepPaid');
  const objective = before.find((e) => e.t === 'ObjectiveScored');
  const discarded = after.find((e) => e.t === 'MarketDiscarded');
  const nextEvent = after.find((e) => e.t === 'EventRevealed');
  const nextImmediate = after.filter((e) => (e.t === 'ResourceGained' || e.t === 'ResourceLost' || e.t === 'GloryChanged') && e.source.startsWith('event:'));
  const eraChanged = after.find((e) => e.t === 'EraChanged');
  const gameOver = state.phase === 'gameOver';
  const round = ended && ended.t === 'RoundEnded' ? ended.round : state.round;
  const eraOver = objective && objective.t === 'ObjectiveScored';
  const hasAny = (r: Partial<Record<Resource, number>>) => Object.keys(r).length > 0;
  return (
    <Modal
      title={eraOver && objective.t === 'ObjectiveScored' ? t('roundSummary.eraTitle', { era: t(`era.${objective.era}`) }) : t('roundSummary.title', { round })}
      testId="round-summary"
      footer={
        <button className="btn primary" onClick={onContinue} data-autofocus data-testid="summary-continue">
          {gameOver ? t('roundSummary.toResults') : t('roundSummary.continue', { round: state.round })}
        </button>
      }
    >
      <div className="summary">
        <section>
          <h4>
            <Icon name="rest" size={20} /> {t('roundSummary.rest')}
          </h4>
          {rest && rest.t === 'WorkersRested' ? <ResourceList res={{ food: rest.count * engine.data.rules.restFood }} sign="+" /> : <span className="muted">{t('roundSummary.nothing')}</span>}
        </section>
        <section>
          <h4>
            <Icon name="harvest" size={20} /> {t('roundSummary.harvest')}
          </h4>
          {hasAny(production) ? <ResourceList res={production} sign="+" /> : <span className="muted">{t('roundSummary.nothing')}</span>}
        </section>
        {check && check.t === 'EventChecked' && (
          <section>
            <h4>
              <Icon name="event" size={20} /> {t('roundSummary.check')}: {t(`event.${check.eventId}.name`)}
            </h4>
            <span className={check.passed ? 'good' : 'bad'}>{t(check.passed ? 'outcome.passed' : 'outcome.failed')}</span>{' '}
            {hasAny(checkGain) && <ResourceList res={checkGain} sign="+" />}
            {hasAny(checkLoss) && <ResourceList res={checkLoss} sign="−" className="loss" />}
            {checkGlory !== 0 && (
              <span className={`res-chip ${checkGlory < 0 ? 'loss' : ''}`}>
                <b>{checkGlory > 0 ? `+${checkGlory}` : `−${-checkGlory}`}</b>
                <Icon name="glory" size={18} />
              </span>
            )}
          </section>
        )}
        {upkeep && upkeep.t === 'UpkeepPaid' && (
          <section>
            <h4>
              <Icon name="upkeep" size={20} /> {t('roundSummary.upkeep')}
            </h4>
            <ResourceList res={{ food: upkeep.food }} sign="−" />
            {upkeep.missing > 0 && <span className="bad"> {t('roundSummary.starvation', { n: upkeep.missing * engine.data.rules.starvationGlory })}</span>}
          </section>
        )}
        {objective && objective.t === 'ObjectiveScored' && (
          <section className={`obj-result ${objective.achieved ? 'good' : 'bad'}`}>
            <h4>
              <Icon name="objective" size={20} /> {t('roundSummary.objective')}: {t(`objectiveDef.${objective.objectiveId}.name`)}
            </h4>
            <span>
              {t(objective.achieved ? 'objective.achieved' : 'objective.missed')}
              {objective.achieved && ` · +${engine.idx.objective.get(objective.objectiveId)!.glory} ${t('resource.glory')}`}
            </span>
          </section>
        )}
        {discarded && discarded.t === 'MarketDiscarded' && !eraChanged && <p className="muted">{t('log.MarketDiscarded', { card: t(`card.${discarded.cardId}.name`) })}</p>}
        {nextEvent && nextEvent.t === 'EventRevealed' && (
          <section className="next-event">
            <h4>{t('roundSummary.nextEvent')}</h4>
            <div className="next-event-body">
              <Scene motif={engine.idx.event.get(nextEvent.eventId)!.art} era={state.era} className="next-event-art" />
              <div>
                <strong>{t(`event.${nextEvent.eventId}.name`)}</strong>
                <EventDetails ev={engine.idx.event.get(nextEvent.eventId)!} state={state} />
                {nextImmediate.length > 0 && (
                  <p className="muted">
                    {nextImmediate
                      .map((e) =>
                        e.t === 'GloryChanged'
                          ? `${e.amount > 0 ? '+' : '−'}${Math.abs(e.amount)} ${t('resource.glory')}`
                          : e.t === 'ResourceGained'
                            ? `+${e.amount} ${t(`resource.${e.resource}`)}`
                            : e.t === 'ResourceLost'
                              ? `−${e.amount} ${t(`resource.${e.resource}`)}`
                              : '',
                      )
                      .join(', ')}{' '}
                    ({sourceName(`event:${nextEvent.eventId}`)})
                  </p>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </Modal>
  );
}

export function EraBanner({ era, onDone, duration }: { era: number; onDone: () => void; duration: number }) {
  useEffect(() => {
    const id = setTimeout(onDone, duration);
    return () => clearTimeout(id);
  }, [onDone, duration]);
  return (
    <div className="era-banner" onClick={onDone} role="status" data-testid="era-banner">
      <div className="era-banner-inner" style={{ ['--era' as string]: `var(--era${era})` }}>
        <Scene motif={['stonecircle', 'temple', 'aqueduct', 'cathedral'][era - 1]} era={era} className="era-banner-art" />
        <span className="era-num">{t('era.label', { era: t(`era.roman.${era}`) })}</span>
        <h2>{t(`era.${era}`)}</h2>
      </div>
    </div>
  );
}

interface TutorialStep {
  title: string;
  text: string;
}
const TUT_TARGETS = [null, 'event-card', 'sites', 'market', 'tableau', 'end-round'];

export function Tutorial({ onDone }: { onDone: () => void }) {
  const steps = tRaw<TutorialStep[]>('tutorial.steps');
  const [i, setI] = useState(0);
  useEffect(() => {
    const target = TUT_TARGETS[i];
    const el = target ? document.querySelector(`[data-tut="${target}"]`) : null;
    el?.classList.add('tut-focus');
    return () => el?.classList.remove('tut-focus');
  }, [i]);
  const step = steps[i];
  return (
    <div className="tutorial" role="dialog" aria-label={step.title} data-testid="tutorial">
      <div className="tutorial-card">
        <span className="tut-count">
          {i + 1} / {steps.length}
        </span>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
        <div className="row gap end">
          <button className="btn ghost" onClick={onDone} data-testid="tut-skip">
            {t('tutorial.skip')}
          </button>
          {i > 0 && (
            <button className="btn" onClick={() => setI(i - 1)}>
              {t('tutorial.prev')}
            </button>
          )}
          {i < steps.length - 1 ? (
            <button className="btn primary" onClick={() => setI(i + 1)} data-testid="tut-next" data-autofocus>
              {t('tutorial.next')}
            </button>
          ) : (
            <button className="btn primary" onClick={onDone} data-testid="tut-done">
              {t('tutorial.done')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
