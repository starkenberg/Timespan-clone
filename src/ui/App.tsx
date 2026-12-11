import { useCallback, useEffect, useMemo, useState } from 'react';
import { engine } from '../engine';
import { GameSession } from '../app/session';
import { loadSettings, saveSettings, type Settings } from '../app/settings';
import { SaveStore } from '../persistence/saves';
import { defaultStore } from '../persistence/storage';
import { t } from '../i18n';
import { AppContext, type AppServices, type HelpTopic } from './context';
import { GameScreen } from './screens/GameScreen';
import { MainMenu, NewGameScreen, SavesScreen, SettingsScreen } from './screens/Menus';
import { ResultScreen } from './screens/Result';
import { HelpModal, RulesScreen } from './screens/Rules';
import { Modal } from './components/Modal';
import { RulesContent } from './screens/Rules';

type Screen = 'menu' | 'new' | 'saves' | 'rules' | 'settings' | 'game' | 'result';

interface Toast {
  id: number;
  msg: string;
  tone: 'info' | 'warn' | 'error';
}

export function App() {
  const kv = useMemo(() => defaultStore(), []);
  const saves = useMemo(() => new SaveStore(kv, engine), [kv]);
  const [settings, setSettings] = useState<Settings>(() => loadSettings(kv));
  const [screen, setScreen] = useState<Screen>('menu');
  const [session, setSession] = useState<GameSession | null>(null);
  const [tutorial, setTutorial] = useState(false);
  const [help, setHelp] = useState<HelpTopic | null>(null);
  const [rulesOverlay, setRulesOverlay] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [menuVersion, setMenuVersion] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.anim = settings.animations;
    root.dataset.text = settings.textSize;
  }, [settings.animations, settings.textSize]);

  const updateSettings = useCallback(
    (patch: Partial<Settings>) =>
      setSettings((s) => {
        const next = { ...s, ...patch };
        saveSettings(kv, next);
        return next;
      }),
    [kv],
  );

  const toast = useCallback((msg: string, tone: Toast['tone'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((ts) => [...ts.slice(-2), { id, msg, tone }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), tone === 'error' ? 6000 : 3200);
  }, []);

  const services: AppServices = useMemo(
    () => ({ engine, saves, settings, updateSettings, showHelp: setHelp, toast }),
    [saves, settings, updateSettings, toast],
  );

  const latest = useMemo(() => saves.latestInProgress(), [saves, screen, menuVersion]);

  const openSave = (id: string) => {
    try {
      const f = saves.read(id);
      if (!f) return;
      const s = GameSession.fromFile(engine, saves, f);
      setSession(s);
      setTutorial(false);
      setScreen(s.state.phase === 'gameOver' ? 'result' : 'game');
    } catch {
      toast(t('error.invalidSave'), 'error');
    }
  };

  const startNew = (o: { name: string; seed: string; tutorial: boolean }) => {
    const s = GameSession.create(engine, saves, { name: o.name, seed: o.seed || undefined });
    setSession(s);
    setTutorial(o.tutorial);
    setScreen('game');
  };

  const toMenu = () => {
    setScreen('menu');
    setMenuVersion((v) => v + 1);
  };

  let content: React.ReactNode = null;
  switch (screen) {
    case 'menu':
      content = (
        <MainMenu
          latest={latest}
          onContinue={() => latest && openSave(latest.id)}
          onNew={() => setScreen('new')}
          onSaves={() => setScreen('saves')}
          onRules={() => setScreen('rules')}
          onSettings={() => setScreen('settings')}
        />
      );
      break;
    case 'new':
      content = <NewGameScreen count={saves.list().length} tutorialDefault={!settings.tutorialSeen} onStart={startNew} onBack={toMenu} />;
      break;
    case 'saves':
      content = (
        <SavesScreen
          onLoad={openSave}
          onBack={toMenu}
          onRestore={(id, index) => {
            const f = saves.read(id);
            if (!f) return;
            const s = GameSession.fromFile(engine, saves, f);
            s.restoreTo(index);
            setSession(s);
            setTutorial(false);
            setScreen('game');
          }}
        />
      );
      break;
    case 'rules':
      content = <RulesScreen onBack={toMenu} />;
      break;
    case 'settings':
      content = <SettingsScreen onBack={toMenu} onTutorial={() => updateSettings({ tutorialSeen: false })} />;
      break;
    case 'game':
      content = session && (
        <GameScreen
          key={session.id}
          session={session}
          showTutorial={tutorial}
          onExit={toMenu}
          onFinished={() => setScreen('result')}
        />
      );
      break;
    case 'result':
      content = session && (
        <ResultScreen
          state={session.state}
          name={session.name}
          seed={session.seed}
          onNew={() => setScreen('new')}
          onMenu={toMenu}
          onBoard={() => setScreen('game')}
          onReplay={() => startNew({ name: `${session.name} ↺`, seed: String(session.seed), tutorial: false })}
        />
      );
      break;
  }

  return (
    <AppContext.Provider value={services}>
      <div className={`app screen-${screen}`}>{content}</div>
      {help && (
        <HelpModal
          topic={help}
          onClose={() => setHelp(null)}
          onMore={() => {
            setHelp(null);
            setRulesOverlay(true);
          }}
        />
      )}
      {rulesOverlay && (
        <Modal title={t('help.title')} onClose={() => setRulesOverlay(false)} wide className="rules-modal">
          <RulesContent />
        </Modal>
      )}
      <div className="toasts" aria-live="polite">
        {toasts.map((x) => (
          <div key={x.id} className={`toast ${x.tone}`} role={x.tone === 'error' ? 'alert' : 'status'} data-testid="toast">
            {x.msg}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}
