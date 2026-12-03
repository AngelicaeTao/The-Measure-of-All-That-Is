import { describe, expect, it } from 'vitest';
import {
  SAVE_BACKUP_KEY,
  SAVE_KEY,
  createNewSave,
  deserializeSave,
  loadSave,
  migrateSave,
  sanitizeSave,
  saveToStorage,
  serializeSave,
  settleOffline,
  type StorageLike,
} from './save';
import type { Production } from './economy';

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }
}

const production: Production = {
  total: { k: 10, m: 0, i: 0 },
  perCard: {},
  base: { k: 10, m: 0, i: 0 },
  adoptedIds: [],
};

describe('save', () => {
  it('creates a new save with 30 tickets and four level-1 halls', () => {
    const save = createNewSave(1_000);
    expect(save.version).toBe(1);
    expect(save.tickets).toBe(30);
    expect(save.halls.science.level).toBe(1);
    expect(save.pity.newbieTenUsed).toBe(false);
    expect(save.cards).toEqual({});
    expect(save.eraId).toBe(1);
    expect(save.litNodesByEra).toEqual({ '1': [] });
    expect(save.claimedObjectives).toEqual([]);
  });

  it('round-trips a save', () => {
    const save = createNewSave(1_000);
    save.tickets = 7;
    save.eraId = 2;
    save.litNodesByEra = { '1': ['n1_01'], '2': [] };
    save.claimedObjectives = ['era1_first_light'];
    save.cards.sci_fire = { count: 2, level: 3, adopted: true };
    const loaded = deserializeSave(serializeSave(save), 2_000);
    expect(loaded.tickets).toBe(7);
    expect(loaded.eraId).toBe(2);
    expect(loaded.litNodesByEra).toEqual({
      '1': ['n1_01'],
      '2': [],
      '3': [],
      '4': [],
    });
    expect(loaded.claimedObjectives).toEqual(['era1_first_light']);
    expect(loaded.cards.sci_fire).toEqual({
      count: 2,
      level: 3,
      adopted: true,
    });
  });

  it('sanitizes invalid cards, levels and nodes', () => {
    const sanitized = sanitizeSave({
      version: 1,
      tickets: 5,
      cards: {
        unknown_card: { count: 1, level: 1, adopted: true },
        sci_fire: { count: 2, level: 99, adopted: true },
      },
      litNodes: ['n1_01', 'not_a_node'],
      halls: { science: { level: 99 } },
    });
    expect(sanitized.cards.unknown_card).toBeUndefined();
    expect(sanitized.cards.sci_fire.level).toBe(5);
    expect(sanitized.litNodesByEra['1']).toEqual(['n1_01']);
    expect(sanitized.litNodesByEra['2']).toEqual([]);
    expect(sanitized.halls.science.level).toBe(5);
    expect(sanitized.tickets).toBe(5);
  });

  it('migrates an unversioned save', () => {
    const migrated = migrateSave(
      {
        version: 0,
        tickets: 9,
        cards: { sci_fire: { count: 1, level: 1, adopted: false } },
      },
      1_000,
    );
    expect(migrated.version).toBe(1);
    expect(migrated.tickets).toBe(9);
    expect(migrated.cards.sci_fire.count).toBe(1);
  });

  it('keeps legacy nodes in era one and filters them from era two', () => {
    const migrated = migrateSave(
      {
        version: 1,
        eraId: 2,
        litNodes: ['n1_01'],
        litNodesByEra: { '2': ['n1_01', 'not_a_node'] },
        claimedObjectives: ['era1_first_light', 'era1_first_light'],
      },
      1_000,
    );
    expect(migrated.eraId).toBe(2);
    expect(migrated.litNodesByEra['1']).toEqual(['n1_01']);
    expect(migrated.litNodesByEra['2']).toEqual([]);
    expect(migrated.claimedObjectives).toEqual(['era1_first_light']);
  });

  it('settles two hours of offline production at 50%', () => {
    const save = createNewSave(0);
    save.lastSeenAt = 0;
    const result = settleOffline(save, 2 * 3600 * 1000, production);
    expect(result.save.resources.k).toBeCloseTo(36_000, 5);
    expect(result.report?.seconds).toBe(7_200);
    expect(result.report?.capped).toBe(false);
  });

  it('caps offline production at eight hours', () => {
    const save = createNewSave(0);
    save.lastSeenAt = 0;
    const result = settleOffline(save, 10 * 3600 * 1000, production);
    expect(result.save.resources.k).toBeCloseTo(144_000, 5);
    expect(result.report?.seconds).toBe(28_800);
    expect(result.report?.capped).toBe(true);
  });

  it('does not show a report for a short absence but still grants resources', () => {
    const save = createNewSave(0);
    save.lastSeenAt = 0;
    const result = settleOffline(save, 30_000, production);
    expect(result.save.resources.k).toBeCloseTo(150, 5);
    expect(result.report).toBeNull();
  });

  it('backs up corrupt storage and starts a new save', () => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, '{bad json');
    const save = loadSave(storage);
    expect(save.tickets).toBe(30);
    expect(storage.getItem(SAVE_BACKUP_KEY)).toBe('{bad json');
  });

  it('loads a stored save', () => {
    const storage = new MemoryStorage();
    const save = createNewSave(1_000);
    save.tickets = 12;
    save.cards.sci_fire = { count: 1, level: 1, adopted: true };
    saveToStorage(save, storage);
    const loaded = loadSave(storage);
    expect(loaded.tickets).toBe(12);
    expect(loaded.cards.sci_fire.adopted).toBe(true);
  });
});
