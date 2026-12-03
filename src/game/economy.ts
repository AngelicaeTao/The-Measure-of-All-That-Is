import type {
  Card,
  Category,
  OwnedCard,
  Resources,
  SaveV1,
} from './types';
import {
  CARD_LEVEL_MULT,
  CATEGORIES,
  ERA_MULTIPLIERS,
  HALL_LEVEL_MULT,
  HALL_SLOTS,
  RARITY_META,
  emptyResources,
} from './types';
import { ALL_CARDS, CARD_MAP } from '../content/cards';
import { getEraById } from '../content/eras';
import { getChoiceBonus } from '../content/choices';
import { TECH_NODES } from '../content/nodes';
import { getLitNodes } from './techTree';

export type Production = {
  total: Resources;
  perCard: Record<string, Resources>;
  base: Resources;
  adoptedIds: string[];
};

const CATEGORY_OUTPUT: Record<Category, Partial<Resources>> = {
  science: { k: 1 },
  engineering: { m: 1, k: 0.5 },
  humanities: { i: 1, k: 0.5 },
  philosophy: { i: 1, k: 0.5 },
};

export function addResources(a: Resources, b: Resources): Resources {
  return { k: a.k + b.k, m: a.m + b.m, i: a.i + b.i };
}

export function subtractResources(a: Resources, b: Resources): Resources {
  return { k: a.k - b.k, m: a.m - b.m, i: a.i - b.i };
}

export function scaleResources(value: Resources, factor: number): Resources {
  return { k: value.k * factor, m: value.m * factor, i: value.i * factor };
}

export function canAfford(have: Resources, cost: { k: number; m: number }): boolean {
  return have.k >= cost.k && have.m >= cost.m;
}

export function getAdoptedCardIds(save: SaveV1): Set<string> {
  return new Set(
    Object.entries(save.cards)
      .filter(([, owned]) => owned.adopted)
      .map(([id]) => id),
  );
}

export function getNodeBonus(save: SaveV1): Resources {
  const bonus = emptyResources();
  const lit = new Set(getLitNodes(save));
  for (const node of TECH_NODES) {
    if (node.era !== save.eraId || !lit.has(node.id)) continue;
    bonus[node.effect.resource] += node.effect.pct;
  }
  const choiceBonus = getChoiceBonus(save.eraChoices ?? {});
  bonus.k += choiceBonus.k;
  bonus.m += choiceBonus.m;
  bonus.i += choiceBonus.i;
  return bonus;
}

export function getHallSlots(save: SaveV1, category: Category): number {
  return HALL_SLOTS + (save.halls[category].level - 1);
}

export function getHallUpgradeCost(level: number): { k: number; m: number } {
  return { k: 600 * level * level, m: 150 * level * level };
}

export function getCardProduction(
  card: Card,
  owned: OwnedCard | undefined,
  save: SaveV1,
  adoptedIds: Set<string>,
): Resources {
  if (!owned || !owned.adopted) return emptyResources();

  const hallLevel = Math.min(
    HALL_LEVEL_MULT.length,
    Math.max(1, save.halls[card.category].level),
  );
  const cardLevel = Math.min(
    CARD_LEVEL_MULT.length,
    Math.max(1, owned.level),
  );
  const eraMultiplier =
    ERA_MULTIPLIERS[Math.min(card.era, ERA_MULTIPLIERS.length) - 1];

  const catalyst =
    RARITY_META[card.rarity].base *
    CARD_LEVEL_MULT[cardLevel - 1] *
    2.0 *
    eraMultiplier *
    HALL_LEVEL_MULT[hallLevel - 1];

  const hasSynergy = (card.synergy ?? []).some((id) => adoptedIds.has(id));
  const value = catalyst * (hasSynergy ? 1.5 : 1);

  const ratio = CATEGORY_OUTPUT[card.category];
  const result: Resources = {
    k: value * (ratio.k ?? 0) + (card.output?.k ?? 0),
    m: value * (ratio.m ?? 0) + (card.output?.m ?? 0),
    i: value * (ratio.i ?? 0) + (card.output?.i ?? 0),
  };

  const bonus = getNodeBonus(save);
  result.k *= 1 + bonus.k;
  result.m *= 1 + bonus.m;
  result.i *= 1 + bonus.i;
  return result;
}

export function getProduction(save: SaveV1): Production {
  const adoptedIds = getAdoptedCardIds(save);
  const perCard: Record<string, Resources> = {};
  const total = emptyResources();

  for (const id of adoptedIds) {
    const card = CARD_MAP.get(id);
    const owned = save.cards[id];
    if (!card || !owned) continue;
    const produced = getCardProduction(card, owned, save, adoptedIds);
    perCard[id] = produced;
    total.k += produced.k;
    total.m += produced.m;
    total.i += produced.i;
  }

  const bonus = getNodeBonus(save);
  const era = getEraById(save.eraId);
  const base: Resources = {
    k: era.baseProduction.k * (1 + bonus.k),
    m: era.baseProduction.m * (1 + bonus.m),
    i: era.baseProduction.i * (1 + bonus.i),
  };

  total.k += base.k;
  total.m += base.m;
  total.i += base.i;

  return {
    total,
    perCard,
    base,
    adoptedIds: [...adoptedIds],
  };
}

export function getHallProduction(save: SaveV1, category: Category): Resources {
  const production = getProduction(save);
  const result = emptyResources();
  for (const [id, value] of Object.entries(production.perCard)) {
    const card = CARD_MAP.get(id);
    if (!card || card.category !== category) continue;
    result.k += value.k;
    result.m += value.m;
    result.i += value.i;
  }
  return result;
}

export function getCivilizationScore(save: SaveV1): {
  score: number;
  max: number;
  percent: number;
  adoptedCount: number;
  litNodes: number;
  completion: number;
} {
  const adoptedCount = getAdoptedCardIds(save).size;
  const era = getEraById(save.eraId);
  const litNodes = getLitNodes(save).length;
  const completion =
    era.nodeTarget > 0 ? Math.min(1, litNodes / era.nodeTarget) : 1;
  const score = adoptedCount + litNodes * 3 + completion * 20;
  const max = ALL_CARDS.length + era.nodeTarget * 3 + 20;
  const percent = max > 0 ? Math.min(100, (score / max) * 100) : 0;
  return { score, max, percent, adoptedCount, litNodes, completion };
}

function combinations<T>(items: T[], limit: number): T[][] {
  const result: T[][] = [[]];
  const walk = (start: number, current: T[]) => {
    if (current.length >= limit) return;
    for (let i = start; i < items.length; i += 1) {
      const next = [...current, items[i]];
      result.push(next);
      walk(i + 1, next);
    }
  };
  walk(0, []);
  return result;
}

function scoreAdoption(save: SaveV1, adopted: Set<string>): number {
  let value = 0;
  for (const id of adopted) {
    const card = CARD_MAP.get(id);
    const owned = save.cards[id];
    if (!card || !owned) continue;
    const produced = getCardProduction(
      card,
      { ...owned, adopted: true },
      save,
      adopted,
    );
    value += produced.k + produced.m + produced.i;
  }
  const bonus = getNodeBonus(save);
  const era = getEraById(save.eraId);
  value +=
    era.baseProduction.k * (1 + bonus.k) +
    era.baseProduction.m * (1 + bonus.m) +
    era.baseProduction.i * (1 + bonus.i);
  return value;
}

export function getOptimalAdoption(save: SaveV1): Set<string> {
  const combosByCategory = CATEGORIES.map((category) => {
    const owned = ALL_CARDS.filter(
      (card) => card.category === category && save.cards[card.id],
    ).map((card) => card.id);
    const options = combinations(owned, getHallSlots(save, category));
    // 卡池扩大后全量组合会指数膨胀；先按单门类收益裁剪，再跨门类比较。
    return options
      .map((option) => ({
        option,
        value: scoreAdoption(save, new Set(option)),
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 16)
      .map((entry) => entry.option);
  });

  let best = new Set<string>();
  let bestValue = -1;

  const walk = (index: number, chosen: string[]) => {
    if (index === CATEGORIES.length) {
      const set = new Set(chosen);
      const value = scoreAdoption(save, set);
      if (
        value > bestValue + 1e-9 ||
        (Math.abs(value - bestValue) <= 1e-9 && set.size > best.size)
      ) {
        bestValue = value;
        best = set;
      }
      return;
    }
    for (const option of combosByCategory[index]) {
      walk(index + 1, chosen.concat(option));
    }
  };

  walk(0, []);
  return best;
}

export function getSynergyPairs(): Array<{ a: Card; b: Card }> {
  const pairs: Array<{ a: Card; b: Card }> = [];
  for (const card of ALL_CARDS) {
    for (const partnerId of card.synergy ?? []) {
      if (card.id < partnerId) {
        const partner = CARD_MAP.get(partnerId);
        if (partner) pairs.push({ a: card, b: partner });
      }
    }
  }
  return pairs;
}
