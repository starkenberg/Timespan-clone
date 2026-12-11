import type { GameState, SiteDef } from '../../engine';
import { t } from '../../i18n';
import { Icon, Worker } from '../art/Icons';
import { Scene } from '../art/Scene';
import { SITE_MOTIF } from '../art/motifs';
import { useApp } from '../context';
import { ResourceList } from './Tokens';

export function SiteEffect({ site }: { site: SiteDef }) {
  const a = site.action;
  switch (a.kind) {
    case 'gain':
      return <ResourceList res={a.gain} sign="+" size={20} />;
    case 'market':
      return (
        <span className="site-eff">
          <ResourceList res={{ gold: a.gold }} sign="+" size={20} />
          <span className="plus">+</span>
          <span className="choice">
            <Icon name="food" size={16} />
            <span>/</span>
            <Icon name="wood" size={16} />
            <span>/</span>
            <Icon name="stone" size={16} />
          </span>
        </span>
      );
    case 'build':
      return (
        <span className="site-eff">
          <Icon name="building" size={18} />
          <Icon name="technology" size={18} />
          <Icon name="culture" size={18} />
          <Icon name="monument" size={18} />
        </span>
      );
    case 'grow':
      return (
        <span className="site-eff">
          <ResourceList res={a.cost} sign="−" size={18} />
          <span className="arrow">→</span>
          <span className="res-chip">
            <b>+1</b>
            <Icon name="folk" size={20} />
          </span>
        </span>
      );
    case 'reserve':
      return (
        <span className="site-eff">
          <span className="mini-card-icon" aria-hidden>▭</span>
          <span className="arrow">→</span>
          <ResourceList res={{ gold: a.gold }} sign="+" size={20} />
        </span>
      );
  }
}

export function SiteTile({ site, state, onSelect, highlight }: { site: SiteDef; state: GameState; onSelect: () => void; highlight?: boolean }) {
  const { engine } = useApp();
  const status = engine.siteStatus(state, site.id);
  const blocked = engine.blockedSites(state).includes(site.id);
  const used = engine.occupancy(state, site.id);
  const reason = !status.ok ? t(`reason.${status.reason}`, status.params) : '';
  const bonus = state.player.built.flatMap((b) => engine.idx.card.get(b)!.effects.filter((e) => e.kind === 'siteBonus' && e.site === site.id));
  return (
    <button
      type="button"
      className={`site ${status.ok ? 'available' : 'unavailable'} ${blocked ? 'blocked' : ''} ${highlight ? 'highlight' : ''}`}
      onClick={onSelect}
      aria-disabled={!status.ok}
      aria-label={`${t(`site.${site.id}`)}. ${t(`siteDesc.${site.id}`)} ${reason}`}
      data-testid={`site-${site.id}`}
      data-tip={reason || t(`siteDesc.${site.id}`)}
    >
      <div className="site-art">
        <Scene motif={SITE_MOTIF[site.id]} era={state.era} />
      </div>
      <div className="site-body">
        <div className="site-title">
          <h3>{t(`site.${site.id}`)}</h3>
        </div>
        <div className="site-effect">
          <SiteEffect site={site} />
        </div>
        {bonus.length > 0 && (
          <div className="site-bonus" title={t('effect.siteBonus', { site: t(`site.${site.id}`) })}>
            {bonus.map((b, i) => (b.kind === 'siteBonus' ? <ResourceList key={i} res={b.gain} sign="+" size={14} /> : null))}
          </div>
        )}
        <div className="slots" aria-label={t('action.slots', { used, slots: site.slots })}>
          {Array.from({ length: site.slots }, (_, i) => (
            <span key={i} className={`slot ${i < used ? 'filled' : ''}`}>
              {i < used ? <Worker size={28} /> : null}
            </span>
          ))}
        </div>
      </div>
      {blocked && (
        <div className="blocked-seal" aria-hidden>
          <Icon name="blocked" size={30} />
        </div>
      )}
    </button>
  );
}
