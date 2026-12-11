/** Textformatering av speldata via språksystemet (inga hårdkodade texter). */
import type { Condition, Counter } from '../engine';
import { t } from '../i18n';

export function counterLabel(c: Counter, plural: boolean): string {
  switch (c.kind) {
    case 'tag':
      return t(plural ? 'counter.tags' : 'counter.tag', { tag: t(`tag.${c.tag}`) });
    case 'type':
      return plural ? t(`cardTypePlural.${c.cardType}`) : t(`cardType.${c.cardType}`);
    case 'cards':
      return t(plural ? 'counter.cardsPlural' : 'counter.cards');
    case 'distinctTypes':
      return t(plural ? 'counter.distinctTypesPlural' : 'counter.distinctTypes');
    case 'resource':
      return t(`resource.${c.resource}`);
    case 'folk':
      return t('counter.folk');
  }
}

export function conditionText(c: Condition): string {
  return t('condition.min', { min: c.min, counter: counterLabel(c.counter, c.min !== 1) });
}

export function perText(counter: Counter, per: number): string {
  return per === 1 ? counterLabel(counter, false) : `${per} ${counterLabel(counter, true)}`;
}

export function counterIcon(c: Counter): string | null {
  switch (c.kind) {
    case 'tag':
      return c.tag;
    case 'type':
      return c.cardType;
    case 'resource':
      return c.resource;
    case 'folk':
      return 'folk';
    default:
      return null;
  }
}
