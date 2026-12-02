import type { Card, Rarity } from '../../game/types';
import { RARITIES } from '../../game/types';
import { era1Cards } from './era1';
import { notableCards } from './notables';

export const ALL_CARDS: Card[] = [...era1Cards];

/**
 * 名人档案卡只在完成对应名人事件后发放，不进入常驻卡池与收集总数，
 * 但仍需要进入 CARD_MAP，供卡库、详情与产出计算使用。
 */
export const NOTABLE_CARDS: Card[] = notableCards;

export const CARD_MAP: Map<string, Card> = new Map(
  [...ALL_CARDS, ...NOTABLE_CARDS].map((card) => [card.id, card]),
);

export const CARDS_BY_RARITY: Record<Rarity, Card[]> = RARITIES.reduce(
  (acc, rarity) => {
    acc[rarity] = ALL_CARDS.filter((card) => card.rarity === rarity);
    return acc;
  },
  {} as Record<Rarity, Card[]>,
);

export const ERA1_CARD_IDS = era1Cards.map((card) => card.id);

export function getCard(id: string): Card | undefined {
  return CARD_MAP.get(id);
}

export function getCardsByCategory(category: Card['category']): Card[] {
  return ALL_CARDS.filter((card) => card.category === category);
}
