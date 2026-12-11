import { RESOURCES, type Resources } from '../../engine';
import { t } from '../../i18n';
import { Icon } from '../art/Icons';
import { useApp } from '../context';

/** Resursmängd som brickor, t.ex. kostnader och vinster. */
export function ResourceList({ res, sign, size = 20, className }: { res: Resources; sign?: '+' | '−'; size?: number; className?: string }) {
  const items = RESOURCES.filter((r) => (res[r] ?? 0) > 0);
  return (
    <span className={`res-list ${className ?? ''}`}>
      {items.map((r) => (
        <span key={r} className="res-chip" title={`${res[r]} ${t(`resource.${r}`)}`}>
          <b>
            {sign ?? ''}
            {res[r]}
          </b>
          <Icon name={r} size={size} />
        </span>
      ))}
    </span>
  );
}

/** Klickbar ikon som öppnar kontextuell hjälp. */
export function HelpIcon({ kind, id, size = 22, label }: { kind: 'resource' | 'tag' | 'cardType'; id: string; size?: number; label?: string }) {
  const { showHelp } = useApp();
  const name = kind === 'resource' ? t(`resource.${id}`) : kind === 'tag' ? t(`tag.${id}`) : t(`cardType.${id}`);
  return (
    <button type="button" className="help-icon" onClick={(e) => { e.stopPropagation(); showHelp({ kind, id }); }} aria-label={label ?? name} title={name}>
      <Icon name={id} size={size} />
    </button>
  );
}
