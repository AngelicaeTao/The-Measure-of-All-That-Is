import { useEffect } from 'react';
import { useGameStore } from '../game/store';

export function useGameLoop(): void {
  const tick = useGameStore((state) => state.tick);
  const saveNow = useGameStore((state) => state.saveNow);

  useEffect(() => {
    const timer = window.setInterval(() => tick(), 1000);

    const onVisibilityChange = () => {
      if (document.hidden) saveNow();
      else tick();
    };

    const onBeforeUnload = () => saveNow();

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('beforeunload', onBeforeUnload);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [tick, saveNow]);
}
