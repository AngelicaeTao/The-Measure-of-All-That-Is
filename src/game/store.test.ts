import { describe, expect, it } from 'vitest';
import { useGameStore } from './store';
import { createNewSave } from './save';
import { ALL_CARDS } from '../content/cards';
import { mulberry32 } from './rng';
import type { SaveV1 } from './types';
import { RARITY_META } from './types';
import { getProduction } from './economy';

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
    expect(after.litNodesByEra['1']).toEqual(['n1_01']);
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

  it('claims a completed objective exactly once', () => {
    const save = createNewSave(1_000);
    save.tickets = 0;
    save.pity.totalPulls = 1;
    setSave(save);

    expect(useGameStore.getState().claimObjective('era1_first_pull')).toBe(true);
    expect(useGameStore.getState().save.tickets).toBe(5);
    expect(useGameStore.getState().save.claimedObjectives).toEqual([
      'era1_first_pull',
    ]);
    expect(useGameStore.getState().claimObjective('era1_first_pull')).toBe(false);
    expect(useGameStore.getState().save.tickets).toBe(5);
    expect(useGameStore.getState().claimObjective('era1_adopt_two')).toBe(false);
    expect(useGameStore.getState().save.tickets).toBe(5);
  });

  it('advances at six nodes and preserves collection and archived technologies', () => {
    const save = createNewSave(1_000);
    save.litNodesByEra['1'] = ['n1_01', 'n1_03', 'n1_05'];
    save.cards.sci_fire = { count: 2, level: 3, adopted: true };
    save.shards = 75;
    save.tickets = 9;
    save.resources = { k: 300, m: 120, i: 20 };
    setSave(save);
    expect(useGameStore.getState().advanceEra()).toBe(false);

    useGameStore.setState((state) => ({
      save: {
        ...state.save,
        litNodesByEra: {
          '1': ['n1_01', 'n1_03', 'n1_05', 'n1_07', 'n1_09', 'n1_10'],
        },
      },
    }));
    expect(useGameStore.getState().advanceEra()).toBe(true);
    const after = useGameStore.getState().save;
    expect(after.eraId).toBe(2);
    expect(after.litNodesByEra['1']).toHaveLength(6);
    expect(after.litNodesByEra['2']).toEqual([]);
    expect(after.cards).toEqual(save.cards);
    expect(after.shards).toBe(75);
    expect(after.tickets).toBe(9);
    expect(after.resources).toEqual({ k: 300, m: 120, i: 20 });
    expect(useGameStore.getState().advanceEra()).toBe(false);
    expect(useGameStore.getState().lightNode('n1_02')).toBe(false);
  });

  it('ticks resources once hydrated', () => {
    const save = createNewSave(1_000);
    save.cards.sci_fire = { count: 1, level: 1, adopted: true };
    setSave(save);
    useGameStore.setState({ lastTickAt: Date.now() - 2_000 });
    useGameStore.getState().tick();
    expect(useGameStore.getState().save.resources.k).toBeGreaterThan(0);
  });

  it('claims the free supply once per cooldown', () => {
    const save = createNewSave(1_000);
    save.tickets = 0;
    setSave(save);
    expect(useGameStore.getState().claimSupply()).toBe(30);
    expect(useGameStore.getState().save.tickets).toBe(30);
    expect(useGameStore.getState().claimSupply()).toBe(0);
    expect(useGameStore.getState().save.tickets).toBe(30);
  });

  it('investigates a relic through three stages', () => {
    setSave(createNewSave(1_000));
    expect(useGameStore.getState().investigateRelic('relic_hearth')?.stage).toBe(1);
    expect(useGameStore.getState().investigateRelic('relic_hearth')?.stage).toBe(2);
    expect(useGameStore.getState().investigateRelic('relic_hearth')?.stage).toBe(3);
    expect(useGameStore.getState().investigateRelic('relic_hearth')).toBeNull();
    const save = useGameStore.getState().save;
    expect(save.relicProgress.relic_hearth).toBe(3);
    expect(save.chronicle.some((entry) => entry.title.includes('火塘余烬'))).toBe(true);
  });

  it('resolves an era choice once and applies its permanent bonus', () => {
    const save = createNewSave(1_000);
    setSave(save);
    const before = getProduction(save).total.k;
    expect(useGameStore.getState().resolveChoice('choice_fire_road', 'stay')).toBe(true);
    const after = useGameStore.getState().save;
    expect(after.eraChoices.choice_fire_road).toBe('stay');
    expect(after.tickets).toBe(36);
    expect(getProduction(after).total.k).toBeCloseTo(before * 1.04, 8);
    expect(useGameStore.getState().resolveChoice('choice_fire_road', 'migrate')).toBe(false);
  });

  it('merges three scrolls into one unowned card', () => {
    const save = createNewSave(1_000);
    save.scrolls = 3;
    setSave(save);
    const cardId = useGameStore.getState().mergeScrolls();
    expect(cardId).toBeTruthy();
    const after = useGameStore.getState().save;
    expect(after.scrolls).toBe(0);
    expect(after.cards[cardId!].count).toBe(1);
    expect(useGameStore.getState().mergeScrolls()).toBeNull();
  });

  it('acknowledges the final era ending once', () => {
    const save = createNewSave(1_000);
    save.eraId = 2;
    save.litNodesByEra['2'] = ['n2_01', 'n2_02', 'n2_03', 'n2_04', 'n2_05', 'n2_06'];
    setSave(save);
    useGameStore.getState().acknowledgeEnding();
    const completedAt = useGameStore.getState().save.completedAt;
    expect(completedAt).toBeGreaterThan(0);
    useGameStore.getState().acknowledgeEnding();
    expect(useGameStore.getState().save.completedAt).toBe(completedAt);
  });
});
