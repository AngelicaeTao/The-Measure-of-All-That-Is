import { describe, expect, it } from 'vitest';
import {
  getCardProduction,
  getCivilizationScore,
  getHallSlots,
  getOptimalAdoption,
  getProduction,
} from './economy';
import { createNewSave } from './save';
import { ALL_CARDS } from '../content/cards';
import type { OwnedCard, SaveV1 } from './types';

const owned = (adopted = true): OwnedCard => ({
  count: 1,
  level: 1,
  adopted,
});

function withCards(cards: Record<string, OwnedCard>): SaveV1 {
  const save = createNewSave(1_000);
  save.cards = cards;
  return save;
}

describe('economy', () => {
  it('counts only adopted cards and adds era base production', () => {
    const save = withCards({ sci_fire: owned(true) });
    const production = getProduction(save);
    expect(production.total.k).toBeCloseTo(52, 5);
    expect(production.total.m).toBeCloseTo(1, 5);
    expect(production.total.i).toBeCloseTo(0.5, 5);
    expect(production.perCard.sci_fire.k).toBeCloseTo(50, 5);
  });

  it('returns base production only when nothing is adopted', () => {
    const save = withCards({ sci_fire: owned(false) });
    const production = getProduction(save);
    expect(production.total.k).toBeCloseTo(2, 5);
    expect(production.total.m).toBeCloseTo(1, 5);
    expect(production.total.i).toBeCloseTo(0.5, 5);
  });

  it('applies the 1.5 synergy multiplier when both cards are adopted', () => {
    const save = withCards({
      sci_fire: owned(true),
      hum_language: owned(true),
    });
    const production = getProduction(save);
    expect(production.perCard.sci_fire.k).toBeCloseTo(75, 5);
    expect(production.perCard.hum_language.i).toBeCloseTo(24, 5);
    expect(production.perCard.hum_language.k).toBeCloseTo(12, 5);
    expect(production.total.k).toBeCloseTo(89, 5);
    expect(production.total.i).toBeCloseTo(24.5, 5);
  });

  it('applies node bonuses to cards and base production', () => {
    const save = withCards({ sci_fire: owned(true) });
    save.litNodesByEra['1'] = ['n1_01'];
    const production = getProduction(save);
    expect(production.perCard.sci_fire.k).toBeCloseTo(52.5, 5);
    expect(production.total.k).toBeCloseTo(54.6, 5);
  });

  it('computes civilization score out of the full card pool', () => {
    const save = createNewSave(1_000);
    for (const card of ALL_CARDS) {
      save.cards[card.id] = owned(true);
    }
    save.litNodesByEra['1'] = ['n1_01', 'n1_03', 'n1_05', 'n1_07', 'n1_09', 'n1_10'];
    const score = getCivilizationScore(save);
    expect(score.adoptedCount).toBe(ALL_CARDS.length);
    expect(score.score).toBeCloseTo(66, 5);
    expect(score.percent).toBeCloseTo(100, 5);
  });

  it('fills three slots per hall and picks high-value cards', () => {
    const save = createNewSave(1_000);
    for (const card of ALL_CARDS) {
      save.cards[card.id] = owned(false);
    }
    const optimal = getOptimalAdoption(save);
    expect(optimal.size).toBe(12);
    expect(optimal.has('sci_fire')).toBe(true);
    expect(optimal.has('hum_language')).toBe(true);
    for (const category of ['science', 'engineering', 'humanities', 'philosophy'] as const) {
      const count = [...optimal].filter(
        (id) => ALL_CARDS.find((card) => card.id === id)?.category === category,
      ).length;
      expect(count).toBeLessThanOrEqual(getHallSlots(save, category));
    }
  });

  it('uses current-era base production without leaking archived node bonuses', () => {
    const save = withCards({ sci_fire: owned(true) });
    save.eraId = 2;
    save.litNodesByEra = { '1': ['n1_01'], '2': [] };
    const production = getProduction(save);
    expect(production.base).toEqual({ k: 3, m: 2, i: 1 });
    expect(production.perCard.sci_fire.k).toBeCloseTo(50, 5);
    expect(production.total.k).toBeCloseTo(53, 5);
    expect(production.total.m).toBeCloseTo(2, 5);
    expect(production.total.i).toBeCloseTo(1, 5);
  });

  it('matches the single-card formula', () => {
    const save = withCards({ sci_fire: owned(true) });
    const produced = getCardProduction(
      ALL_CARDS.find((card) => card.id === 'sci_fire')!,
      save.cards.sci_fire,
      save,
      new Set(['sci_fire']),
    );
    expect(produced.k).toBeCloseTo(50, 5);
    expect(produced.m).toBeCloseTo(0, 5);
    expect(produced.i).toBeCloseTo(0, 5);
  });
});
