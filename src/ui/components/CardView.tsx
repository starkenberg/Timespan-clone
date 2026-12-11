import { memo } from 'react';
import type { CardDef, Resources } from '../../engine';
import { t } from '../../i18n';
import { Icon } from '../art/Icons';
import { Scene } from '../art/Scene';
import { ERA_COLORS, TYPE_COLORS } from '../art/palette';
import { EffectList } from './Effects';
import { ResourceList } from './Tokens';

export type CardVariant = 'market' | 'mini' | 'large';

interface Props {
  card: CardDef;
  variant?: CardVariant;
  cost?: Required<Resources>;
  state?: 'affordable' | 'unaffordable' | 'none';
  selected?: boolean;
  badge?: string;
  onClick?: () => void;
  testId?: string;
}

export const CardView = memo(function CardView({ card, variant = 'market', cost, state = 'none', selected, badge, onClick, testId }: Props) {
  const name = t(`card.${card.id}.name`);
  const typeColor = TYPE_COLORS[card.type];
  const era = ERA_COLORS[card.era];
  const effCost = cost ?? (card.cost as Required<Resources>);
  const discounted = cost && Object.entries(card.cost).some(([k, v]) => (cost[k as keyof Resources] ?? 0) < (v ?? 0));
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      className={`card card-${variant} type-${card.type} ${state} ${selected ? 'selected' : ''}`}
      style={{ ['--type' as string]: typeColor, ['--era' as string]: era.main }}
      onClick={onClick}
      aria-label={`${name}, ${t(`cardType.${card.type}`)}, ${card.glory} ${t('resource.glory')}`}
      data-testid={testId}
      data-card={card.id}
    >
      <div className="card-head">
        <Icon name={card.type} size={variant === 'large' ? 26 : variant === 'mini' ? 14 : 18} />
        <span className="card-name">{name}</span>
        {variant !== 'mini' && <span className="card-era">{t(`era.roman.${card.era}`)}</span>}
      </div>
      <div className="card-art">
        <Scene motif={card.art} era={card.era} />
        {variant !== 'mini' && (
          <div className={`card-cost ${discounted ? 'discounted' : ''}`} title={t('action.cost')}>
            <ResourceList res={effCost} size={variant === 'large' ? 26 : 19} />
          </div>
        )}
        <div className="card-glory" title={`${card.glory} ${t('resource.glory')}`}>
          <span>{card.glory}</span>
        </div>
      </div>
      {variant !== 'mini' && (
        <>
          <div className="card-tags">
            {card.tags.map((tg, i) => (
              <Icon key={i} name={tg} size={variant === 'large' ? 24 : 17} title={t(`tag.${tg}`)} />
            ))}
            <span className="card-type-label">{t(`cardType.${card.type}`)}</span>
          </div>
          <div className="card-text">
            <EffectList card={card} compact={variant === 'market'} />
            {variant === 'large' && <p className="flavor">{t(`card.${card.id}.flavor`)}</p>}
          </div>
        </>
      )}
      {variant === 'mini' && (
        <div className="card-tags mini">
          {card.tags.map((tg, i) => (
            <Icon key={i} name={tg} size={13} />
          ))}
        </div>
      )}
      {badge && <span className="card-badge">{badge}</span>}
    </Tag>
  );
});
