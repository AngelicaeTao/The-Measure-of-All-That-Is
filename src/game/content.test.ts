import { describe, expect, it } from 'vitest';
import { validateContent } from '../content/validate';
import { ALL_CARDS } from '../content/cards';
import { SCENE_PROPS } from '../content/sceneProps';
import { TECH_NODES } from '../content/nodes';
import { CATEGORIES } from './types';

describe('content integrity', () => {
  it('has no validation errors', () => {
    expect(validateContent()).toEqual([]);
  });

  it('ships 16 cards, 4 per category', () => {
    expect(ALL_CARDS).toHaveLength(16);
    for (const category of CATEGORIES) {
      expect(
        ALL_CARDS.filter((card) => card.category === category),
      ).toHaveLength(4);
    }
  });

  it('ships 10 nodes and 14 scene props', () => {
    expect(TECH_NODES).toHaveLength(10);
    expect(SCENE_PROPS).toHaveLength(14);
  });

  it('declares synergies in both directions', () => {
    for (const card of ALL_CARDS) {
      for (const partnerId of card.synergy ?? []) {
        const partner = ALL_CARDS.find((item) => item.id === partnerId);
        expect(partner).toBeDefined();
        expect(partner?.synergy).toContain(card.id);
      }
    }
  });
});
