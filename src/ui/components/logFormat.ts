import type { GameEvent } from '../../engine';
import { t } from '../../i18n';

export function sourceName(source: string): string {
  const [kind, id] = source.split(':');
  if (kind === 'card') return t(`card.${id}.name`);
  if (kind === 'site') return t(`site.${id}`);
  if (kind === 'event') return t(`event.${id}.name`);
  return t(`log.source.${source}`);
}

/** Formaterar en spelhändelse som en loggrad. `null` = visas inte. */
export function formatEvent(e: GameEvent): { text: string; tone?: 'good' | 'bad' | 'head' | 'era' } | null {
  const res = (r: string) => t(`resource.${r}`).toLowerCase();
  switch (e.t) {
    case 'GameStarted':
      return { text: t('log.GameStarted', { seed: e.seed }) };
    case 'RoundStarted':
      return { text: t('log.RoundStarted', { round: e.round }), tone: 'head' };
    case 'EraChanged':
      return { text: t('log.EraChanged', { era: t(`era.${e.era}`) }), tone: 'era' };
    case 'EventRevealed':
      return { text: t('log.EventRevealed', { event: t(`event.${e.eventId}.name`) }) };
    case 'SiteBlocked':
      return { text: t('log.SiteBlocked', { site: t(`site.${e.site}`) }) };
    case 'WorkerPlaced':
      return { text: t('log.WorkerPlaced', { site: t(`site.${e.site}`) }) };
    case 'ResourceGained':
      return { text: `${t('log.ResourceGained', { amount: e.amount, resource: res(e.resource) })} (${sourceName(e.source)})`, tone: 'good' };
    case 'ResourceSpent':
      return { text: `${t('log.ResourceSpent', { amount: e.amount, resource: res(e.resource) })} (${sourceName(e.source)})` };
    case 'ResourceLost':
      return { text: `${t('log.ResourceLost', { amount: e.amount, resource: res(e.resource) })} (${sourceName(e.source)})`, tone: 'bad' };
    case 'GloryChanged':
      return {
        text: `${t('log.GloryChanged', { sign: e.amount > 0 ? '+' : '−', amount: Math.abs(e.amount) })} (${sourceName(e.source)})`,
        tone: e.amount > 0 ? 'good' : 'bad',
      };
    case 'CardBuilt':
      return { text: t('log.CardBuilt', { card: t(`card.${e.cardId}.name`) }), tone: 'good' };
    case 'CardReserved':
      return { text: t('log.CardReserved', { card: t(`card.${e.cardId}.name`) }) };
    case 'FolkGrown':
      return { text: t('log.FolkGrown', { folk: e.folk }), tone: 'good' };
    case 'WorkersRested':
      return { text: t('log.WorkersRested', { count: e.count }) };
    case 'EventChecked':
      return {
        text: t('log.EventChecked', { event: t(`event.${e.eventId}.name`), result: t(e.passed ? 'outcome.passed' : 'outcome.failed').toLowerCase() }),
        tone: e.passed ? 'good' : 'bad',
      };
    case 'UpkeepPaid':
      return e.missing > 0 ? { text: t('log.UpkeepMissing', { missing: e.missing }), tone: 'bad' } : { text: t('log.UpkeepPaid', { food: e.food }) };
    case 'ObjectiveScored':
      return {
        text: t('log.ObjectiveScored', { objective: t(`objectiveDef.${e.objectiveId}.name`), result: t(e.achieved ? 'objective.achieved' : 'objective.missed').toLowerCase() }),
        tone: e.achieved ? 'good' : 'bad',
      };
    case 'MarketDiscarded':
      return { text: t('log.MarketDiscarded', { card: t(`card.${e.cardId}.name`) }) };
    case 'MarketRefilled':
      return null;
    case 'RoundEnded':
      return { text: t('log.RoundEnded', { round: e.round }) };
    case 'GameEnded':
      return { text: t('log.GameEnded', { total: e.total }), tone: 'era' };
  }
}
