import type { SaveV1 } from './types';
import { POI_GATHER_COOLDOWN } from './types';
import { getLitNodes } from './techTree';
import { getPoiDefinition, type PoiDefinition } from '../content/pois';

export const getPoi = (propId: string) => getPoiDefinition(propId);

/**
 * 场景遗物本身先于档案存在：即使尚未采用对应卡牌，也可以靠近、观察与调查。
 * 采用卡牌后，物件会以更完整的形态出现在场景里。
 */
export function isPoiUnlocked(save: SaveV1, propId: string): boolean {
  const definition = getPoiDefinition(propId);
  if (!definition) return false;
  return definition.era <= save.eraId;
}

export const isPoiInvestigated = (save: SaveV1, propId: string) =>
  save.poi.investigated.includes(propId);
export const isPoiInterpreted = (save: SaveV1, propId: string) =>
  save.poi.interpreted.includes(propId);

export function canInterpretPoi(save: SaveV1, definition: PoiDefinition): boolean {
  if (!isPoiInvestigated(save, definition.propId)) return false;
  if (isPoiInterpreted(save, definition.propId)) return false;
  return definition.interpret.nodeId
    ? getLitNodes(save).includes(definition.interpret.nodeId)
    : true;
}

export function getPoiGatherRemaining(save: SaveV1, propId: string, now = Date.now()): number {
  if (!isPoiInterpreted(save, propId)) return 0;
  return Math.max(0, POI_GATHER_COOLDOWN - (now - (save.poi.gatheredAt[propId] ?? 0)));
}

export const canGatherPoi = (save: SaveV1, propId: string, now = Date.now()) =>
  isPoiInterpreted(save, propId) && getPoiGatherRemaining(save, propId, now) <= 0;
