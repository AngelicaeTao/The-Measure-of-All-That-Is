import { describe, expect, it } from 'vitest';
import { useGameStore } from './store';
import { createNewSave } from './save';
import { ALL_CARDS } from '../content/cards';
import { mulberry32 } from './rng';
import type { SaveV1 } from './types';
import { RARITY_META } from './types';

function setSave(save: SaveV1): void {
  useGameStore.setState({
    save,
    hydrated: true,
    offlineReport: null,
    lastPull: [],
    lastGift: null,
    lastTickAt: Date.now(),
    lastPersistAt: Date.now(),
  });
}

describe('store', () => {
  it('enforces three adoption slots per hall', () => {
    const save = createNewSave(1_000);
    save.cards = {
      sci_fire: { count: 1, level: 1, adopted: false },
      sci_tally: { count: 1, level: 1, adopted: false },
      sci_moon: { count: 1, level: 1, adopted: false },
      sci_herb: { count: 1, level: 1, adopted: false },
    };
    setSave(save);
    const store = useGameStore.getState();
    expect(store.toggleAdopt('sci_fire')).toBe(true);
    expect(store.toggleAdopt('sci_tally')).toBe(true);
    expect(store.toggleAdopt('sci_moon')).toBe(true);
    expect(store.toggleAdopt('sci_herb')).toBe(false);
    expect(
      Object.values(useGameStore.getState().save.cards).filter(
        (card) => card.adopted,
      ),
    ).toHaveLength(3);
  });

  it('fills twelve slots with one-click optimal', () => {
    const save = createNewSave(1_000);
    for (const card of ALL_CARDS) {
      save.cards[card.id] = { count: 1, level: 1, adopted: false };
    }
    setSave(save);
    useGameStore.getState().adoptOptimal();
    const adopted = Object.values(useGameStore.getState().save.cards).filter(
      (card) => card.adopted,
    );
    expect(adopted).toHaveLength(12);
  });

  it('lights a node and deducts resources', () => {
    const save = createNewSave(1_000);
    save.cards.sci_fire = { count: 1, level: 1, adopted: true };
    save.resources = { k: 120, m: 30, i: 0 };
    setSave(save);

    expect(useGameStore.getState().lightNode('n1_01')).toBe(true);
    const after = useGameStore.getState().save;
    expect(after.resources.k).toBe(0);
    expect(after.resources.m).toBe(0);
    expect(after.litNodes).toEqual(['n1_01']);
    expect(useGameStore.getState().lightNode('n1_01')).toBe(false);
  });

  it('rejects a node when resources are insufficient', () => {
    const save = createNewSave(1_000);
    save.cards.sci_fire = { count: 1, level: 1, adopted: true };
    save.resources = { k: 10, m: 5, i: 0 };
    setSave(save);
    expect(useGameStore.getState().lightNode('n1_01')).toBe(false);
  });

  it('guarantees a legendary and gifts fire in the newbie ten-pull', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const save = createNewSave(1_000);
      save.tickets = 30;
      setSave(save);

      const results = useGameStore.getState().pull(10, mulberry32(seed));
      const after = useGameStore.getState();

      expect(results).toHaveLength(10);
      expect(after.save.tickets).toBe(20);
      expect(after.save.pity.newbieTenUsed).toBe(true);
      expect(
        results.some(
          (result) =>
            RARITY_META[result.rarity].order >= RARITY_META.legendary.order,
        ),
      ).toBe(true);

      const hasFire = results.some((result) => result.cardId === 'sci_fire');
      if (!hasFire) {
        expect(after.lastGift?.cardId).toBe('sci_fire');
        expect(after.save.cards.sci_fire).toBeDefined();
      } else {
        expect(after.lastGift).toBeNull();
      }
    }
  });

  it('turns duplicate cards into shards', () => {
    const save = createNewSave(1_000);
    save.tickets = 10;
    save.pity.newbieTenUsed = true;
    for (const card of ALL_CARDS) {
      save.cards[card.id] = { count: 1, level: 1, adopted: false };
    }
    setSave(save);

    const results = useGameStore.getState().pull(10, mulberry32(5));
    expect(results.every((result) => !result.isNew)).toBe(true);
    expect(useGameStore.getState().save.shards).toBeGreaterThan(0);
  });

  it('rejects pulls without tickets', () => {
    const save = createNewSave(1_000);
    save.tickets = 0;
    setSave(save);
    expect(useGameStore.getState().pull(10)).toEqual([]);
  });

  it('supports a single pull', () => {
    const save = createNewSave(1_000);
    save.tickets = 1;
    setSave(save);
    const results = useGameStore.getState().pull(1, mulberry32(3));
    expect(results).toHaveLength(1);
    expect(useGameStore.getState().save.tickets).toBe(0);
  });

  it('ticks resources once hydrated', () => {
    const save = createNewSave(1_000);
    save.cards.sci_fire = { count: 1, level: 1, adopted: true };
    setSave(save);
    useGameStore.setState({ lastTickAt: Date.now() - 2_000 });
    useGameStore.getState().tick();
    expect(useGameStore.getState().save.resources.k).toBeGreaterThan(0);
  });
});
