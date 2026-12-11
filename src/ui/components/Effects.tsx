import type { CardDef, CardEffect } from '../../engine';
import { t } from '../../i18n';
import { Icon } from '../art/Icons';
import { counterIcon, perText } from '../format';
import { ResourceList } from './Tokens';

export function EffectLine({ e, compact }: { e: CardEffect; compact?: boolean }) {
  switch (e.kind) {
    case 'immediate':
      return (
        <div className="effect">
          <span className="effect-label">{t('effect.immediate')}:</span>
          {e.gain && <ResourceList res={e.gain} sign="+" size={compact ? 15 : 18} />}
          {e.glory ? (
            <span className="res-chip">
              <b>+{e.glory}</b>
              <Icon name="glory" size={compact ? 15 : 18} />
            </span>
          ) : null}
        </div>
      );
    case 'production':
      return (
        <div className="effect">
          <Icon name="harvest" size={compact ? 15 : 18} />
          <span className="effect-label">{t('effect.production')}:</span>
          <ResourceList res={e.gain} sign="+" size={compact ? 15 : 18} />
        </div>
      );
    case 'siteBonus':
      return (
        <div className="effect">
          <span className="effect-label">{t('effect.siteBonus', { site: t(`site.${e.site}`) })}:</span>
          <ResourceList res={e.gain} sign="+" size={compact ? 15 : 18} />
        </div>
      );
    case 'discount':
      return (
        <div className="effect">
          <Icon name={e.cardType} size={compact ? 15 : 18} />
          <span>
            {t('effect.discount', {
              type: t(`cardTypePlural.${e.cardType}`),
              amount: e.amount,
              resource: t(`resource.${e.resource}`).toLowerCase(),
            })}
          </span>
        </div>
      );
    case 'upkeepReduction':
      return (
        <div className="effect">
          <Icon name="upkeep" size={compact ? 15 : 18} />
          <span>{t('effect.upkeepReduction', { amount: e.amount })}</span>
        </div>
      );
    case 'endScore': {
      const ic = counterIcon(e.counter);
      return (
        <div className="effect endscore">
          {ic && <Icon name={ic} size={compact ? 15 : 18} />}
          <span>
            {t('effect.endScore', { glory: e.glory, per: '', counter: perText(e.counter, e.per) })}
          </span>
        </div>
      );
    }
  }
}

export function EffectList({ card, compact }: { card: CardDef; compact?: boolean }) {
  if (card.effects.length === 0) return <div className="effect muted">{t('effect.none')}</div>;
  return (
    <div className="effects">
      {card.effects.map((e, i) => (
        <EffectLine key={i} e={e} compact={compact} />
      ))}
    </div>
  );
}
