import { describe, expect, it } from 'vitest';
import { ALL_CARDS } from '../content/cards';
import {
  drawCards,
  pullsUntilEpic,
  pullsUntilFoundational,
  pullsUntilLegendary,
} from './gacha';
import { mulberry32 } from './rng';
import type { PityState, Rarity } from './types';
import { RARITY_META } from './types';

const emptyPity = (): PityState => ({
  sinceEpic: 0,
  sinceLegendary: 0,
  sinceFoundational: 0,
  totalPulls: 0,
  newbieTenUsed: false,
  fireGiftUsed: false,
});

describe('gacha', () => {
  it('never exceeds epic, legendary and foundational pity gaps', () => {
    const rng = mulberry32(20261201);
    let pity = emptyPity();
    let lastEpic = -1;
    let lastLegendary = -1;
    let lastFoundational = -1;
    let maxEpicGap = 0;
    let maxLegendaryGap = 0;
    let maxFoundationalGap = 0;

    for (let index = 0; index < 12000; index += 1) {
      const outcome = drawCards({
        pity,
        pool: ALL_CARDS,
        owned: {},
        count: 1,
        rng,
      });
      pity = outcome.pity;
      const rarity = outcome.results[0].rarity;
      const order = RARITY_META[rarity].order;

      if (order >= RARITY_META.epic.order) {
        maxEpicGap = Math.max(maxEpicGap, index - lastEpic - 1);
        lastEpic = index;
      }
      if (order >= RARITY_META.legendary.order) {
        maxLegendaryGap = Math.max(maxLegendaryGap, index - lastLegendary - 1);
        lastLegendary = index;
      }
      if (rarity === 'foundational') {
        maxFoundationalGap = Math.max(
          maxFoundationalGap,
          index - lastFoundational - 1,
        );
        lastFoundational = index;
      }
    }

    expect(maxEpicGap).toBeLessThanOrEqual(9);
    expect(maxLegendaryGap).toBeLessThanOrEqual(39);
    expect(maxFoundationalGap).toBeLessThanOrEqual(119);
  });

  it('produces a plausible rarity distribution with pity', () => {
    const rng = mulberry32(778899);
    let pity = emptyPity();
    const counts: Record<Rarity, number> = {
      common: 0,
      rare: 0,
      epic: 0,
      legendary: 0,
      foundational: 0,
    };
    const total = 60000;

    for (let index = 0; index < total; index += 1) {
      const outcome = drawCards({
        pity,
        pool: ALL_CARDS,
        owned: {},
        count: 1,
        rng,
      });
      pity = outcome.pity;
      counts[outcome.results[0].rarity] += 1;
    }

    expect(counts.common / total).toBeGreaterThan(0.45);
    expect(counts.common / total).toBeLessThan(0.6);
    expect(counts.rare / total).toBeGreaterThan(0.24);
    expect(counts.rare / total).toBeLessThan(0.34);
    expect(counts.epic / total).toBeGreaterThan(0.09);
    expect(counts.epic / total).toBeLessThan(0.16);
    expect(counts.legendary / total).toBeGreaterThan(0.035);
    expect(counts.legendary / total).toBeLessThan(0.08);
    expect(counts.foundational / total).toBeGreaterThan(0.001);
    // 90 抽起每抽 +0.2% 的软保底会把有效奠基率从基础 0.5% 抬到约 1.3%。
    expect(counts.foundational / total).toBeLessThan(0.02);
  });

  it('guarantees a legendary in the newbie ten-pull', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const outcome = drawCards({
        pity: emptyPity(),
        pool: ALL_CARDS,
        owned: {},
        count: 10,
        rng: mulberry32(seed),
        isNewbieTen: true,
      });
      expect(outcome.results).toHaveLength(10);
      expect(
        outcome.results.some(
          (result) =>
            RARITY_META[result.rarity].order >= RARITY_META.legendary.order,
        ),
      ).toBe(true);
    }
  });

  it('gifts fire when the newbie ten-pull does not contain it', () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const outcome = drawCards({
        pity: emptyPity(),
        pool: ALL_CARDS,
        owned: {},
        count: 10,
        rng: mulberry32(seed),
        isNewbieTen: true,
      });
      const drewFire = outcome.results.some(
        (result) => result.cardId === 'sci_fire',
      );
      if (drewFire) {
        expect(outcome.giftCardId).toBeUndefined();
      } else {
        expect(outcome.giftCardId).toBe('sci_fire');
      }
    }
  });

  it('does not gift fire when the player already owns it', () => {
    const outcome = drawCards({
      pity: emptyPity(),
      pool: ALL_CARDS,
      owned: { sci_fire: { count: 1, level: 1, adopted: true } },
      count: 10,
      rng: mulberry32(9),
      isNewbieTen: true,
    });
    expect(outcome.giftCardId).toBeUndefined();
  });

  it('reports pity counters', () => {
    const pity = emptyPity();
    expect(pullsUntilEpic(pity)).toBe(10);
    expect(pullsUntilLegendary(pity)).toBe(40);
    expect(pullsUntilFoundational(pity)).toBe(120);
  });
});
