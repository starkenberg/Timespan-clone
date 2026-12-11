import { useMemo, useRef, useState } from 'react';
import type { Settings } from '../../app/settings';
import { roundRestorePoints, SaveError, type SaveSummary } from '../../persistence/saves';
import { t } from '../../i18n';
import { Scene } from '../art/Scene';
import { useApp } from '../context';
import { Modal } from '../components/Modal';

export function MainMenu({ onNew, onContinue, onSaves, onRules, onSettings, latest }: { onNew: () => void; onContinue: () => void; onSaves: () => void; onRules: () => void; onSettings: () => void; latest: SaveSummary | null }) {
  return (
    <div className="menu-screen" data-testid="main-menu">
      <div className="menu-hero">
        <Scene motif="stonecircle" era={1} className="hero-art a" />
        <Scene motif="temple" era={2} className="hero-art b" />
        <Scene motif="aqueduct" era={3} className="hero-art c" />
        <Scene motif="cathedral" era={4} className="hero-art d" />
      </div>
      <div className="menu-panel">
        <div className="title-block">
          <span className="brand-mark big">K</span>
          <h1>{t('app.title')}</h1>
          <p className="subtitle">{t('app.subtitle')}</p>
        </div>
        <nav className="menu-buttons">
          {latest && (
            <button className="btn primary big" onClick={onContinue} data-testid="menu-continue">
              {t('menu.continue')}
              <small>
                {latest.name} · {t('menu.continueHint', { round: latest.round, era: t(`era.roman.${latest.era}`) })}
              </small>
            </button>
          )}
          <button className={`btn big ${latest ? '' : 'primary'}`} onClick={onNew} data-testid="menu-new">
            {t('menu.newGame')}
          </button>
          <button className="btn big" onClick={onSaves} data-testid="menu-saves">
            {t('menu.saves')}
          </button>
          <button className="btn big" onClick={onRules} data-testid="menu-rules">
            {t('menu.rules')}
          </button>
          <button className="btn big" onClick={onSettings} data-testid="menu-settings">
            {t('menu.settings')}
          </button>
        </nav>
      </div>
    </div>
  );
}

export function NewGameScreen({ onStart, onBack, count, tutorialDefault }: { onStart: (o: { name: string; seed: string; tutorial: boolean }) => void; onBack: () => void; count: number; tutorialDefault: boolean }) {
  const [name, setName] = useState(t('newGame.defaultName', { n: count + 1 }));
  const [seed, setSeed] = useState('');
  const [tutorial, setTutorial] = useState(tutorialDefault);
  return (
    <div className="page" data-testid="new-game">
      <div className="paper narrow">
        <h1>{t('newGame.title')}</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onStart({ name: name.trim() || t('newGame.defaultName', { n: count + 1 }), seed: seed.trim(), tutorial });
          }}
        >
          <label className="field">
            <span>{t('newGame.name')}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder={t('newGame.namePlaceholder')} data-testid="input-name" />
          </label>
          <label className="field">
            <span>{t('newGame.seed')}</span>
            <input value={seed} onChange={(e) => setSeed(e.target.value)} maxLength={40} data-testid="input-seed" />
            <small>{t('newGame.seedHelp')}</small>
          </label>
          <label className="check">
            <input type="checkbox" checked={tutorial} onChange={(e) => setTutorial(e.target.checked)} data-testid="input-tutorial" />
            <span>{t('newGame.tutorial')}</span>
          </label>
          <div className="row gap end">
            <button type="button" className="btn" onClick={onBack}>
              {t('menu.back')}
            </button>
            <button type="submit" className="btn primary" data-testid="start-game">
              {t('newGame.start')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SavesScreen({ onLoad, onBack, onRestore }: { onLoad: (id: string) => void; onBack: () => void; onRestore: (id: string, index: number) => void }) {
  const { saves, toast } = useApp();
  const [version, setVersion] = useState(0);
  const list = useMemo(() => saves.list(), [saves, version]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmDel, setConfirmDel] = useState<SaveSummary | null>(null);
  const [restore, setRestore] = useState<SaveSummary | null>(null);

  const doExport = (id: string, name: string) => {
    const blob = new Blob([saves.exportJson(id)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kronika-${name.replace(/[^\wåäöÅÄÖ-]+/g, '_')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const doImport = async (file: File) => {
    try {
      saves.importJson(await file.text());
      toast(t('saves.importOk'));
      setVersion((v) => v + 1);
    } catch (e) {
      const key = e instanceof SaveError ? `error.${e.message}` : 'error.invalidSave';
      toast(t('saves.importFailed', { error: t(key) }), 'error');
    }
  };
  const fmtDate = (iso: string) => new Date(iso).toLocaleString('sv-SE', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="page" data-testid="saves">
      <div className="paper">
        <h1>{t('saves.title')}</h1>
        {list.length === 0 && <p className="muted">{t('saves.empty')}</p>}
        <ul className="save-list">
          {list.map((s) => (
            <li key={s.id} data-testid="save-item">
              <div className="save-info">
                <strong>{s.name}</strong>
                <span>{s.finished ? t('saves.finished', { total: s.total ?? 0 }) : t('saves.inProgress', { round: s.round })}</span>
                <small className="muted">{t('saves.updated', { date: fmtDate(s.updatedAt) })}</small>
              </div>
              <div className="row gap">
                <button className="btn primary" onClick={() => onLoad(s.id)} data-testid="save-load">
                  {t('saves.load')}
                </button>
                <button className="btn" onClick={() => setRestore(s)} data-testid="save-restore">
                  {t('saves.restore')}
                </button>
                <button className="btn" onClick={() => doExport(s.id, s.name)} data-testid="save-export">
                  {t('saves.export')}
                </button>
                <button className="btn danger" onClick={() => setConfirmDel(s)} data-testid="save-delete">
                  {t('saves.delete')}
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="row gap end">
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} data-testid="import-input" />
          <button className="btn" onClick={() => fileRef.current?.click()} data-testid="save-import">
            {t('saves.import')}
          </button>
          <button className="btn" onClick={onBack}>
            {t('menu.back')}
          </button>
        </div>
      </div>
      {confirmDel && (
        <Modal
          title={t('saves.delete')}
          onClose={() => setConfirmDel(null)}
          footer={
            <>
              <button className="btn" onClick={() => setConfirmDel(null)}>
                {t('action.cancel')}
              </button>
              <button
                className="btn danger"
                data-testid="confirm-delete"
                onClick={() => {
                  saves.remove(confirmDel.id);
                  setConfirmDel(null);
                  setVersion((v) => v + 1);
                }}
              >
                {t('saves.delete')}
              </button>
            </>
          }
        >
          <p>{t('saves.confirmDelete', { name: confirmDel.name })}</p>
        </Modal>
      )}
      {restore && <RestoreModal save={restore} onClose={() => setRestore(null)} onRestore={(i) => onRestore(restore.id, i)} />}
    </div>
  );
}

function RestoreModal({ save, onClose, onRestore }: { save: SaveSummary; onClose: () => void; onRestore: (index: number) => void }) {
  const { saves } = useApp();
  const file = saves.read(save.id);
  const pts = file ? roundRestorePoints(file.actions) : [];
  return (
    <Modal title={t('saves.restoreTitle', { name: save.name })} onClose={onClose} testId="restore">
      <p className="muted">{t('saves.restoreHint')}</p>
      <div className="restore-list">
        {pts.map((p) => (
          <button key={p.index} className="btn" onClick={() => onRestore(p.index)} data-testid={`restore-${p.round}`}>
            {t('saves.restorePoint', { round: p.round, n: p.index })}
          </button>
        ))}
      </div>
    </Modal>
  );
}

export function SettingsScreen({ onBack, onTutorial }: { onBack: () => void; onTutorial?: () => void }) {
  const { settings, updateSettings } = useApp();
  const opt = <K extends keyof Settings>(k: K, v: Settings[K], label: string) => (
    <button className={`seg ${settings[k] === v ? 'on' : ''}`} aria-pressed={settings[k] === v} onClick={() => updateSettings({ [k]: v } as Partial<Settings>)} data-testid={`set-${String(k)}-${String(v)}`}>
      {label}
    </button>
  );
  return (
    <div className="page" data-testid="settings">
      <div className="paper narrow">
        <h1>{t('settings.title')}</h1>
        <div className="setting">
          <span>{t('settings.animations')}</span>
          <div className="segmented">
            {opt('animations', 'full', t('settings.animFull'))}
            {opt('animations', 'reduced', t('settings.animReduced'))}
            {opt('animations', 'off', t('settings.animOff'))}
          </div>
        </div>
        <div className="setting">
          <span>{t('settings.textSize')}</span>
          <div className="segmented">
            {opt('textSize', 'normal', t('settings.textNormal'))}
            {opt('textSize', 'large', t('settings.textLarge'))}
          </div>
        </div>
        <label className="check">
          <input type="checkbox" checked={settings.confirmBuild} onChange={(e) => updateSettings({ confirmBuild: e.target.checked })} data-testid="set-confirmBuild" />
          <span>{t('settings.confirmBuild')}</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={settings.confirmEnd} onChange={(e) => updateSettings({ confirmEnd: e.target.checked })} />
          <span>{t('settings.confirmEnd')}</span>
        </label>
        <div className="setting">
          <span>{t('settings.language')}</span>
          <div className="segmented">
            <button className="seg on" aria-pressed>
              Svenska
            </button>
          </div>
        </div>
        <div className="row gap end">
          {onTutorial && (
            <button className="btn" onClick={onTutorial}>
              {t('settings.showTutorial')}
            </button>
          )}
          <button className="btn primary" onClick={onBack} data-testid="settings-back">
            {t('menu.back')}
          </button>
        </div>
      </div>
    </div>
  );
}
