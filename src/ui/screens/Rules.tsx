import { useState } from 'react';
import { CARD_TYPES, RESOURCES, TAGS, type Era } from '../../engine';
import { t } from '../../i18n';
import { Icon } from '../art/Icons';
import { Scene } from '../art/Scene';
import { SITE_MOTIF } from '../art/motifs';
import { useApp, type HelpTopic } from '../context';
import { CardView } from '../components/CardView';
import { EventDetails } from '../components/EventCard';
import { Modal } from '../components/Modal';
import { SiteEffect } from '../components/SiteTile';
import { conditionText } from '../format';

const TABS = ['overview', 'round', 'sites', 'cards', 'resources', 'events', 'objectives', 'scoring', 'allCards'] as const;
type Tab = (typeof TABS)[number];

const PHASES = ['dawn', 'work', 'harvest', 'upkeep', 'renewal'];

function RankLine() {
  const { engine } = useApp();
  const r = Object.fromEntries(engine.data.rules.ranks.map((k) => [k.id, k.min]));
  return <p>{t('rankHelp', r)}</p>;
}

export function RulesContent({ initial = 'overview' as Tab }) {
  const { engine } = useApp();
  const [tab, setTab] = useState<Tab>(initial);
  const [era, setEra] = useState<Era | 0>(0);
  const [detail, setDetail] = useState<string | null>(null);
  return (
    <div className="rules">
      <nav className="tabs" role="tablist">
        {TABS.map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)} data-testid={`tab-${k}`}>
            {t(`help.${k}`)}
          </button>
        ))}
      </nav>
      <div className="tab-body" role="tabpanel">
        {tab === 'overview' && (
          <>
            <p className="lead">{t('help.goal')}</p>
            <div className="era-strip">
              {[1, 2, 3, 4].map((e) => (
                <figure key={e}>
                  <Scene motif={['stonecircle', 'temple', 'aqueduct', 'cathedral'][e - 1]} era={e} />
                  <figcaption>
                    {t(`era.roman.${e}`)} · {t(`era.${e}`)}
                  </figcaption>
                </figure>
              ))}
            </div>
            <h3>{t('help.tips')}</h3>
            <p>{t('help.tipsText')}</p>
            <p className="muted">{t('help.contextHint')}</p>
          </>
        )}
        {tab === 'round' && (
          <>
            <p className="lead">{t('help.roundText')}</p>
            <ol className="phase-list">
              {PHASES.map((p) => (
                <li key={p}>
                  <strong>{t(`phase.${p}`)}</strong> – {t(`phaseHelp.${p}`)}
                </li>
              ))}
            </ol>
          </>
        )}
        {tab === 'sites' && (
          <>
            <p className="lead">{t('help.sitesText')}</p>
            <div className="site-help-grid">
              {engine.data.sites.map((s) => (
                <div key={s.id} className="site-help">
                  <Scene motif={SITE_MOTIF[s.id]} era={1} />
                  <div>
                    <h4>
                      {t(`site.${s.id}`)} <small>({s.slots})</small>
                    </h4>
                    <SiteEffect site={s} />
                    <p>{t(`siteDesc.${s.id}`)}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
        {tab === 'cards' && (
          <>
            <p className="lead">{t('help.cardsText')}</p>
            <ul className="icon-list">
              {CARD_TYPES.map((c) => (
                <li key={c}>
                  <Icon name={c} size={28} /> <strong>{t(`cardType.${c}`)}</strong> – {t(`cardTypeHelp.${c}`)}
                </li>
              ))}
            </ul>
          </>
        )}
        {tab === 'resources' && (
          <>
            <ul className="icon-list">
              {[...RESOURCES, 'glory', 'folk'].map((r) => (
                <li key={r}>
                  <Icon name={r} size={28} /> <strong>{t(`resource.${r}`)}</strong> – {t(`resourceHelp.${r}`)}
                </li>
              ))}
            </ul>
            <h3>{t('help.symbols')}</h3>
            <ul className="icon-list">
              {TAGS.map((tg) => (
                <li key={tg}>
                  <Icon name={tg} size={28} /> <strong>{t(`tag.${tg}`)}</strong> – {t(`tagHelp.${tg}`)}
                </li>
              ))}
            </ul>
          </>
        )}
        {tab === 'events' && (
          <>
            <p className="lead">{t('help.eventsText')}</p>
            <div className="event-help-grid">
              {engine.data.events.map((ev) => (
                <div key={ev.id} className="event-help">
                  <Scene motif={ev.art} era={ev.era} />
                  <div>
                    <h4>
                      {t(`event.${ev.id}.name`)} <small>({t(`era.roman.${ev.era}`)})</small>
                    </h4>
                    <EventDetails ev={ev} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
        {tab === 'objectives' && (
          <>
            <p className="lead">{t('help.objectivesText')}</p>
            <ul className="icon-list">
              {engine.data.objectives.map((o) => (
                <li key={o.id}>
                  <span className="era-chip">{t(`era.roman.${o.era}`)}</span> <strong>{t(`objectiveDef.${o.id}.name`)}</strong> – {conditionText(o.condition)} → {o.glory} {t('resource.glory')}
                </li>
              ))}
            </ul>
          </>
        )}
        {tab === 'scoring' && (
          <>
            <p className="lead">{t('help.scoringText')}</p>
            <RankLine />
          </>
        )}
        {tab === 'allCards' && (
          <>
            <div className="segmented">
              {[0, 1, 2, 3, 4].map((e) => (
                <button key={e} className={`seg ${era === e ? 'on' : ''}`} onClick={() => setEra(e as Era | 0)}>
                  {e === 0 ? '∗' : `${t(`era.roman.${e}`)} ${t(`era.${e}`)}`}
                </button>
              ))}
            </div>
            <div className="gallery" data-testid="gallery">
              {engine.data.cards
                .filter((c) => era === 0 || c.era === era)
                .map((c) => (
                  <CardView key={c.id} card={c} onClick={() => setDetail(c.id)} />
                ))}
            </div>
          </>
        )}
      </div>
      {detail && (
        <Modal title={t(`card.${detail}.name`)} onClose={() => setDetail(null)}>
          <div className="center">
            <CardView card={engine.idx.card.get(detail)!} variant="large" />
          </div>
        </Modal>
      )}
    </div>
  );
}

export function RulesScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="page" data-testid="rules">
      <div className="paper wide">
        <div className="row between">
          <h1>{t('help.title')}</h1>
          <button className="btn" onClick={onBack} data-testid="rules-back">
            {t('menu.back')}
          </button>
        </div>
        <RulesContent />
      </div>
    </div>
  );
}

/** Kontextuell hjälp för en symbol, resurs, plats eller fas. */
export function HelpModal({ topic, onClose, onMore }: { topic: HelpTopic; onClose: () => void; onMore: () => void }) {
  const { engine } = useApp();
  let title = '';
  let body: React.ReactNode = null;
  let icon: string | null = null;
  switch (topic.kind) {
    case 'resource':
      title = t(`resource.${topic.id}`);
      body = <p>{t(`resourceHelp.${topic.id}`)}</p>;
      icon = topic.id;
      break;
    case 'tag':
      title = t(`tag.${topic.id}`);
      body = <p>{t(`tagHelp.${topic.id}`)}</p>;
      icon = topic.id;
      break;
    case 'cardType':
      title = t(`cardType.${topic.id}`);
      body = <p>{t(`cardTypeHelp.${topic.id}`)}</p>;
      icon = topic.id;
      break;
    case 'site':
      title = t(`site.${topic.id}`);
      body = <p>{t(`siteDesc.${topic.id}`)}</p>;
      break;
    case 'phase':
      title = t('help.round');
      body = (
        <ol className="phase-list">
          {PHASES.map((p) => (
            <li key={p} className={p === topic.id ? 'on' : ''}>
              <strong>{t(`phase.${p}`)}</strong> – {t(`phaseHelp.${p}`)}
            </li>
          ))}
        </ol>
      );
      break;
    case 'rank': {
      title = t('help.scoring');
      const r = Object.fromEntries(engine.data.rules.ranks.map((k) => [k.id, k.min]));
      body = <p>{t('rankHelp', r)}</p>;
      break;
    }
  }
  return (
    <Modal
      title={
        <span className="row gap">
          {icon && <Icon name={icon} size={30} />} {title}
        </span>
      }
      onClose={onClose}
      testId="help-modal"
      footer={
        <button className="btn" onClick={onMore}>
          {t('help.title')}
        </button>
      }
    >
      {body}
    </Modal>
  );
}
