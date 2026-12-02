import type { SaveV1 } from './types';
import { POI_GATHER_COOLDOWN } from './types';
import { getAdoptedCardIds } from './economy';
import { getLitNodes } from './techTree';
import { getPropById, isPropVisible } from '../content/sceneProps';
import { getPoiDefinition, type PoiDefinition } from '../content/pois';

export function getPoi(propId: string): PoiDefinition | undefined {
  return getPoiDefinition(propId);
}

export function isPoiUnlocked(save: SaveV1, propId: string): boolean {
  const prop = getPropById(propId);
  if (!prop) return false;
  return isPropVisible(prop, getAdoptedCardIds(save));
}

export function isPoiInvestigated(save: SaveV1, propId: string): boolean {
  return save.poi.investigated.includes(propId);
}

export function isPoiInterpreted(save: SaveV1, propId: string): boolean {
  return save.poi.interpreted.includes(propId);
}

export function canInterpretPoi(
  save: SaveV1,
  definition: PoiDefinition,
): boolean {
  if (!isPoiInvestigated(save, definition.propId)) return false;
  if (isPoiInterpreted(save, definition.propId)) return false;
  if (!definition.interpret.nodeId) return true;
  return getLitNodes(save).includes(definition.interpret.nodeId);
}

export function getPoiGatherRemaining(
  save: SaveV1,
  propId: string,
  now: number = Date.now(),
): number {
  if (!isPoiInterpreted(save, propId)) return 0;
  const last = save.poi.gatheredAt[propId] ?? 0;
  return Math.max(0, POI_GATHER_COOLDOWN - (now - last));
}

export function canGatherPoi(
  save: SaveV1,
  propId: string,
  now: number = Date.now(),
): boolean {
  return (
    isPoiInterpreted(save, propId) &&
    getPoiGatherRemaining(save, propId, now) <= 0
  );
}
