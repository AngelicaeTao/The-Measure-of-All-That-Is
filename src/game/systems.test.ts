import { describe, expect, it } from 'vitest';
import { useGameStore } from './store';
import { createNewSave } from './save';
import { getCommissionDayKey } from './commissions';
import { FREE_TICKET_AMOUNT } from './types';
import type { SaveV1 } from './types';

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

describe('interest point systems', () => {
  it('grants 30 tickets every eight hours', () => {
    const save = createNewSave();
    save.tickets = 0;
    save.freeTicketAt = 0;
    setSave(save);

    expect(useGameStore.getState().claimFreeTickets()).toBe(true);
    expect(useGameStore.getState().save.tickets).toBe(FREE_TICKET_AMOUNT);
    expect(useGameStore.getState().claimFreeTickets()).toBe(false);

    useGameStore.setState((state) => ({
      save: { ...state.save, freeTicketAt: Date.now() - 8 * 3600 * 1000 },
    }));
    expect(useGameStore.getState().claimFreeTickets()).toBe(true);
    expect(useGameStore.getState().save.tickets).toBe(FREE_TICKET_AMOUNT * 2);
  });

  it('resolves an event and writes it into the chronicle', () => {
    const save = createNewSave();
    save.events.pending = ['ev_long_night'];
    save.resources = { k: 0, m: 500, i: 0 };
    setSave(save);

    const result = useGameStore
      .getState()
      .resolveEvent('ev_long_night', 'migrate');
    expect(result).toBeTruthy();

    const after = useGameStore.getState().save;
    expect(after.resources.m).toBe(380);
    expect(after.resources.k).toBe(600);
    expect(after.events.pending).toEqual([]);
    expect(after.events.resolved).toContain('ev_long_night');
    expect(after.chronicle.some((entry) => entry.id === 'event:ev_long_night')).toBe(
      true,
    );
  });

  it('investigates and interprets a scene relic', () => {
    const save = createNewSave();
    save.cards.sci_fire = { count: 1, level: 1, adopted: true };
    save.resources = { k: 1_000, m: 0, i: 0 };
    save.litNodesByEra['1'] = ['n1_01'];
    setSave(save);

    expect(useGameStore.getState().investigatePoi('fire')).toBe(true);
    const investigated = useGameStore.getState().save;
    expect(investigated.poi.investigated).toContain('fire');
    expect(investigated.resources.k).toBe(880);

    expect(useGameStore.getState().interpretPoi('fire')).toBe(true);
    const interpreted = useGameStore.getState().save;
    expect(interpreted.poi.interpreted).toContain('fire');
    expect(
      interpreted.chronicle.some((entry) => entry.id === 'poi:fire'),
    ).toBe(true);
  });

  it('claims a completed daily commission', () => {
    const save = createNewSave();
    save.commissions = {
      dayKey: getCommissionDayKey(),
      ids: ['sci_pulls'],
      baseline: { pulls: 0 },
      claimed: [],
    };
    save.pity.totalPulls = 3;
    save.tickets = 0;
    setSave(save);

    expect(useGameStore.getState().claimCommission('sci_pulls')).toBe(true);
    const after = useGameStore.getState().save;
    expect(after.tickets).toBe(2);
    expect(after.commissions.claimed).toContain('sci_pulls');
    expect(useGameStore.getState().claimCommission('sci_pulls')).toBe(false);
  });

  it('plays a notable through three beats and grants the ending trait', () => {
    const save = createNewSave();
    save.notables.activeId = 'notable_sui';
    save.notables.beatIndex = 0;
    save.tickets = 0;
    setSave(save);

    const first = useGameStore.getState().advanceNotable('add_fuel');
    expect(first?.done).toBe(false);
    expect(useGameStore.getState().save.notables.beatIndex).toBe(1);

    const second = useGameStore.getState().advanceNotable('give');
    expect(second?.done).toBe(false);

    const third = useGameStore.getState().advanceNotable('tool');
    expect(third?.done).toBe(true);
    expect(third?.ending?.trait).toBe('trait_flame_knowledge');

    const after = useGameStore.getState().save;
    expect(after.notables.completed).toContain('notable_sui');
    expect(after.notables.traits).toContain('trait_flame_knowledge');
    expect(after.cards.fig_sui).toBeDefined();
    expect(
      after.chronicle.some((entry) => entry.id === 'notable:notable_sui'),
    ).toBe(true);
  });

  it('upgrades a card, synthesizes from scrolls and upgrades a hall', () => {
    const save = createNewSave();
    save.cards.sci_fire = { count: 1, level: 1, adopted: true };
    save.shards = 5_000;
    save.scrolls.science = 3;
    save.resources = { k: 0, m: 600, i: 200 };
    save.blueprints = 1;
    setSave(save);

    expect(useGameStore.getState().upgradeCard('sci_fire')).toBe(true);
    expect(useGameStore.getState().save.cards.sci_fire.level).toBe(2);

    const synthesized = useGameStore.getState().synthesizeCard('science');
    expect(synthesized).toBeTruthy();
    if (synthesized) {
      expect(useGameStore.getState().save.cards[synthesized]).toBeDefined();
    }
    expect(useGameStore.getState().save.scrolls.science).toBe(0);

    expect(useGameStore.getState().upgradeHall('science')).toBe(true);
    const after = useGameStore.getState().save;
    expect(after.halls.science.level).toBe(2);
    expect(after.resources.m).toBe(0);
    expect(after.resources.i).toBe(0);
    expect(after.blueprints).toBe(0);
  });
});
