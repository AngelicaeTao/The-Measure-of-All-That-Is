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

  it('ships 16 era-1 cards plus 12 cards for each later era', () => {
    expect(ALL_CARDS).toHaveLength(52);
    const era1 = ALL_CARDS.filter((card) => card.era === 1);
    const era2 = ALL_CARDS.filter((card) => card.era === 2);
    const era3 = ALL_CARDS.filter((card) => card.era === 3);
    const era4 = ALL_CARDS.filter((card) => card.era === 4);
    expect(era1).toHaveLength(16);
    expect(era2).toHaveLength(12);
    expect(era3).toHaveLength(12);
    expect(era4).toHaveLength(12);
    for (const category of CATEGORIES) {
      expect(era1.filter((card) => card.category === category)).toHaveLength(4);
      expect(era2.filter((card) => card.category === category)).toHaveLength(3);
      expect(era3.filter((card) => card.category === category)).toHaveLength(3);
      expect(era4.filter((card) => card.category === category)).toHaveLength(3);
    }
  });

  it('ships 28 nodes and 39 scene props', () => {
    expect(TECH_NODES).toHaveLength(28);
    expect(SCENE_PROPS).toHaveLength(39);
    expect(TECH_NODES.filter((node) => node.era === 2)).toHaveLength(6);
    expect(TECH_NODES.filter((node) => node.era === 3)).toHaveLength(6);
    expect(TECH_NODES.filter((node) => node.era === 4)).toHaveLength(6);
    expect(SCENE_PROPS.filter((prop) => prop.id === 'furnace')).toHaveLength(1);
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
