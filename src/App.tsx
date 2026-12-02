import { useEffect } from 'react';
import { useGameStore } from './game/store';
import { useGameLoop } from './hooks/useGameLoop';
import { useHashRoute } from './hooks/useHashRoute';
import { ResourceBar } from './components/HUD/ResourceBar';
import { BottomNav } from './components/HUD/BottomNav';
import { OfflineModal } from './components/HUD/OfflineModal';
import { Home } from './pages/Home';
import { Gacha } from './pages/Gacha';
import { Civilization } from './pages/Civilization';
import { TechTree } from './pages/TechTree';
import { Chronicle } from './pages/Chronicle';

export default function App() {
  const hydrate = useGameStore((state) => state.hydrate);
  const hydrated = useGameStore((state) => state.hydrated);
  const route = useHashRoute();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route]);

  useGameLoop();

  if (!hydrated) {
    return <div className="boot">正在开启大档案馆…</div>;
  }

  return (
    <div className={`app-shell${route === 'home' ? ' app-shell--home' : ''}`}>
      <ResourceBar />
      <main>
        {route === 'home' ? <Home /> : null}
        {route === 'gacha' ? <Gacha /> : null}
        {route === 'civilization' ? <Civilization /> : null}
        {route === 'tech' ? <TechTree /> : null}
        {route === 'chronicle' ? <Chronicle /> : null}
      </main>
      <BottomNav route={route} />
      <OfflineModal />
    </div>
  );
}
