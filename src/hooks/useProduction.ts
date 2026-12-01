import { useMemo } from 'react';
import { useGameStore } from '../game/store';
import { getProduction, type Production } from '../game/economy';

export function useProduction(): Production {
  const save = useGameStore((state) => state.save);
  return useMemo(() => getProduction(save), [save]);
}
