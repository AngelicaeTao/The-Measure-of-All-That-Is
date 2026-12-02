import type { Card, Category, SaveV1 } from './types';
import {
  CARD_MAX_LEVEL,
  HALL_MAX_LEVEL,
  RARITY_META,
} from './types';
import { ALL_CARDS, CARD_MAP } from '../content/cards';

export function getCardUpgradeCost(
  card: Card,
  currentLevel: number,
): number {
  const base = RARITY_META[card.rarity].upgradeShards;
  return base * Math.max(1, currentLevel);
}

export function canUpgradeCard(save: SaveV1, cardId: string): boolean {
  const card = CARD_MAP.get(cardId);
  const owned = save.cards[cardId];
  if (!card || !owned) return false;
  if (owned.level >= CARD_MAX_LEVEL) return false;
  return save.shards >= getCardUpgradeCost(card, owned.level);
}

export const SYNTH_SCROLL_COST = 3;
export const SYNTH_SHARD_COST = 120;

export function getSynthesisCandidates(
  save: SaveV1,
  category: Category,
): Card[] {
  return ALL_CARDS.filter(
    (card) =>
      card.category === category &&
      card.era <= save.eraId &&
      !card.notableId &&
      card.rarity !== 'foundational' &&
      !save.cards[card.id],
  );
}

export function canSynthesizeCard(
  save: SaveV1,
  category: Category,
): boolean {
  return (
    save.scrolls[category] >= SYNTH_SCROLL_COST &&
    save.shards >= SYNTH_SHARD_COST &&
    getSynthesisCandidates(save, category).length > 0
  );
}

export type HallUpgradeCost = {
  m: number;
  i: number;
  blueprints: number;
};

export function getHallUpgradeCost(level: number): HallUpgradeCost {
  return {
    m: 600 * level * level,
    i: 200 * level,
    blueprints: level,
  };
}

export function canUpgradeHall(save: SaveV1, category: Category): boolean {
  const hall = save.halls[category];
  if (hall.level >= HALL_MAX_LEVEL) return false;
  const cost = getHallUpgradeCost(hall.level);
  return (
    save.resources.m >= cost.m &&
    save.resources.i >= cost.i &&
    save.blueprints >= cost.blueprints
  );
}
