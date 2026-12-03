import type { Card, Rarity } from '../../game/types';
import { RARITIES } from '../../game/types';
import { era1Cards } from './era1';
import { era2Cards } from './era2';
import { era3Cards } from './era3';
import { era4Cards } from './era4';

export const ALL_CARDS: Card[] = [
  ...era1Cards,
  ...era2Cards,
  ...era3Cards,
  ...era4Cards,
];

export const CARD_MAP: Map<string, Card> = new Map(
  ALL_CARDS.map((card) => [card.id, card]),
);

export const CARDS_BY_RARITY: Record<Rarity, Card[]> = RARITIES.reduce(
  (acc, rarity) => {
    acc[rarity] = ALL_CARDS.filter((card) => card.rarity === rarity);
    return acc;
  },
  {} as Record<Rarity, Card[]>,
);

export const ERA1_CARD_IDS = era1Cards.map((card) => card.id);
export const ERA2_CARD_IDS = era2Cards.map((card) => card.id);
export const ERA3_CARD_IDS = era3Cards.map((card) => card.id);
export const ERA4_CARD_IDS = era4Cards.map((card) => card.id);

export function getCard(id: string): Card | undefined {
  return CARD_MAP.get(id);
}

export function getCardsByCategory(category: Card['category']): Card[] {
  return ALL_CARDS.filter((card) => card.category === category);
}

export function getEraCards(eraId: number): Card[] {
  return ALL_CARDS.filter((card) => card.era === eraId);
}
