import type { SaveV1 } from './types';
import { getLitNodes } from './techTree';
import { getCivilizationScore } from './economy';
import {
  NOTABLES,
  getNotable,
  type Notable,
  type NotableOption,
  type NotableRequirement,
} from '../content/notables';

export function hasNotableRequirement(
  save: SaveV1,
  requirement?: NotableRequirement,
): boolean {
  if (!requirement) return true;
  const cards = requirement.cards ?? [];
  const nodes = requirement.nodes ?? [];
  return (
    cards.every((id) => Boolean(save.cards[id])) &&
    nodes.every((id) => getLitNodes(save).includes(id))
  );
}

export function isNotableUnlocked(save: SaveV1, notable: Notable): boolean {
  if (notable.era !== save.eraId) return false;
  if (save.notables.completed.includes(notable.id)) return false;
  const score = getCivilizationScore(save);
  if (notable.unlock.minScore && score.percent < notable.unlock.minScore) {
    return false;
  }
  return hasNotableRequirement(save, {
    cards: notable.unlock.cards,
    nodes: notable.unlock.nodes,
  });
}

export function getEligibleNotable(save: SaveV1): Notable | undefined {
  return NOTABLES.find((notable) => isNotableUnlocked(save, notable));
}

export function getActiveNotable(save: SaveV1): Notable | undefined {
  return save.notables.activeId
    ? getNotable(save.notables.activeId)
    : undefined;
}

export function isNotableOptionAvailable(
  save: SaveV1,
  option: NotableOption,
): boolean {
  return hasNotableRequirement(save, option.requires);
}
