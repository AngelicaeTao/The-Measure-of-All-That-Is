import type { ChronicleEntry, SaveV1 } from './types';
import { CHRONICLE_MILESTONES } from './types';

export const hasChronicle = (save: SaveV1, id: string) =>
  save.chronicle.some((entry) => entry.id === id);

export function addChronicle(save: SaveV1, entry: ChronicleEntry): SaveV1 {
  if (hasChronicle(save, entry.id)) return save;
  return { ...save, chronicle: [...save.chronicle, entry] };
}

export function getChronicleMilestoneReward(threshold: number): number {
  const index = CHRONICLE_MILESTONES.indexOf(threshold);
  return index < 0 ? 0 : 3 + index * 2;
}
