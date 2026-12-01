import type {
  Card,
  OwnedCard,
  PityState,
  Rarity,
} from './types';
import { RARITY_META, RARITIES } from './types';
import type { Rng } from './rng';

export const EPIC_PITY = 10;
export const LEGENDARY_HARD_PITY = 40;
export const LEGENDARY_SOFT_START = 30;
export const FOUNDATIONAL_HARD_PITY = 120;
export const FOUNDATIONAL_SOFT_START = 90;

export type DrawInput = {
  pity: PityState;
  pool: Card[];
  owned: Record<string, OwnedCard>;
  count: 1 | 10;
  rng: Rng;
  isNewbieTen?: boolean;
};

export type RawDraw = {
  cardId: string;
  rarity: Rarity;
};

export type DrawOutcome = {
  results: RawDraw[];
  pity: PityState;
  giftCardId?: string;
};

const BASE_WEIGHTS: Record<Rarity, number> = {
  common: 0.55,
  rare: 0.3,
  epic: 0.11,
  legendary: 0.035,
  foundational: 0.005,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function rollWeighted(weights: Partial<Record<Rarity, number>>, rng: Rng): Rarity {
  const entries = RARITIES.map((rarity) => [rarity, weights[rarity] ?? 0] as const)
    .filter(([, weight]) => weight > 0);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  if (total <= 0) return 'common';
  let roll = rng() * total;
  for (const [rarity, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return rarity;
  }
  return entries[entries.length - 1][0];
}

export function rollRarity(pity: PityState, rng: Rng): Rarity {
  const nextFoundational = pity.sinceFoundational + 1;
  const nextLegendary = pity.sinceLegendary + 1;
  const nextEpic = pity.sinceEpic + 1;

  if (nextFoundational >= FOUNDATIONAL_HARD_PITY) {
    return 'foundational';
  }
  if (nextLegendary >= LEGENDARY_HARD_PITY) {
    return 'legendary';
  }
  if (nextEpic >= EPIC_PITY) {
    return rollWeighted(
      {
        epic: BASE_WEIGHTS.epic,
        legendary: BASE_WEIGHTS.legendary,
        foundational: BASE_WEIGHTS.foundational,
      },
      rng,
    );
  }

  const legendaryBonus = clamp(
    (pity.sinceLegendary - (LEGENDARY_SOFT_START - 2)) * 0.02,
    0,
    0.6,
  );
  const foundationalBonus = clamp(
    (pity.sinceFoundational - (FOUNDATIONAL_SOFT_START - 2)) * 0.002,
    0,
    0.1,
  );

  return rollWeighted(
    {
      common: BASE_WEIGHTS.common,
      rare: BASE_WEIGHTS.rare,
      epic: BASE_WEIGHTS.epic,
      legendary: BASE_WEIGHTS.legendary + legendaryBonus,
      foundational: BASE_WEIGHTS.foundational + foundationalBonus,
    },
    rng,
  );
}

export function pickCard(pool: Card[], rarity: Rarity, rng: Rng): Card {
  const exact = pool.filter((card) => card.rarity === rarity);
  if (exact.length > 0) {
    return exact[Math.floor(rng() * exact.length)];
  }

  const order = RARITY_META[rarity].order;
  const fallback = [...pool].sort((a, b) => {
    const da = Math.abs(RARITY_META[a.rarity].order - order);
    const db = Math.abs(RARITY_META[b.rarity].order - order);
    return da - db;
  });
  return fallback[0];
}

function bumpPity(pity: PityState, rarity: Rarity): PityState {
  const order = RARITY_META[rarity].order;
  return {
    ...pity,
    totalPulls: pity.totalPulls + 1,
    sinceEpic: order >= RARITY_META.epic.order ? 0 : pity.sinceEpic + 1,
    sinceLegendary:
      order >= RARITY_META.legendary.order ? 0 : pity.sinceLegendary + 1,
    sinceFoundational:
      rarity === 'foundational' ? 0 : pity.sinceFoundational + 1,
  };
}

function hasLegendaryPlus(results: RawDraw[]): boolean {
  return results.some(
    (result) => RARITY_META[result.rarity].order >= RARITY_META.legendary.order,
  );
}

export function drawCards(input: DrawInput): DrawOutcome {
  let pity = { ...input.pity };
  const results: RawDraw[] = [];

  for (let i = 0; i < input.count; i += 1) {
    const rarity = rollRarity(pity, input.rng);
    const card = pickCard(input.pool, rarity, input.rng);
    results.push({ cardId: card.id, rarity: card.rarity });
    pity = bumpPity(pity, card.rarity);
  }

  // 新手首个十连：必含传世或以上。若未出现，把最后一张替换为传世。
  if (input.isNewbieTen && !hasLegendaryPlus(results)) {
    const legendaryPool = input.pool.filter(
      (card) => card.rarity === 'legendary',
    );
    const replacement = legendaryPool.length > 0
      ? legendaryPool[Math.floor(input.rng() * legendaryPool.length)]
      : pickCard(input.pool, 'epic', input.rng);
    results[results.length - 1] = {
      cardId: replacement.id,
      rarity: replacement.rarity,
    };
    pity = {
      ...pity,
      sinceEpic: 0,
      sinceLegendary:
        RARITY_META[replacement.rarity].order >= RARITY_META.legendary.order
          ? 0
          : pity.sinceLegendary,
    };
  }

  let giftCardId: string | undefined;
  if (input.isNewbieTen && !input.pity.fireGiftUsed) {
    const ownsFire = Boolean(input.owned.sci_fire);
    const drewFire = results.some((result) => result.cardId === 'sci_fire');
    if (!ownsFire && !drewFire) {
      giftCardId = 'sci_fire';
    }
  }

  return { results, pity, giftCardId };
}

export function pullsUntilLegendary(pity: PityState): number {
  return Math.max(0, LEGENDARY_HARD_PITY - pity.sinceLegendary);
}

export function pullsUntilFoundational(pity: PityState): number {
  return Math.max(0, FOUNDATIONAL_HARD_PITY - pity.sinceFoundational);
}

export function pullsUntilEpic(pity: PityState): number {
  return Math.max(0, EPIC_PITY - pity.sinceEpic);
}
