import type { ChronicleEntry, SaveV1 } from './types';
import { CHRONICLE_MILESTONES } from './types';

export function hasChronicle(save: SaveV1, id: string): boolean {
  return save.chronicle.some((entry) => entry.id === id);
}

export function addChronicle(save: SaveV1, entry: ChronicleEntry): SaveV1 {
  if (hasChronicle(save, entry.id)) return save;
  return { ...save, chronicle: [...save.chronicle, entry] };
}

export function getChronicleMilestoneReward(threshold: number): number {
  const index = CHRONICLE_MILESTONES.indexOf(threshold);
  if (index < 0) return 0;
  return 3 + index * 2;
}
