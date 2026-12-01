import { create } from 'zustand';
import type {
  OfflineReport,
  OwnedCard,
  PityState,
  PullResult,
  SaveV1,
} from './types';
import { PULL_COST, RARITY_META } from './types';
import { ALL_CARDS, CARD_MAP } from '../content/cards';
import { createSeed, mulberry32, type Rng } from './rng';
import { drawCards } from './gacha';
import {
  addResources,
  getHallSlots,
  getOptimalAdoption,
  getProduction,
  scaleResources,
} from './economy';
import { canLightNode, getLitNodes, getNodeById } from './techTree';
import { getNextEra } from '../content/eras';
import { canAdvanceEra, getObjective } from './progression';
import {
  clearSave,
  createNewSave,
  loadSave,
  saveToStorage,
  settleOffline,
} from './save';

export type GameStore = {
  save: SaveV1;
  hydrated: boolean;
  offlineReport: OfflineReport | null;
  lastPull: PullResult[];
  lastGift: PullResult | null;
  lastTickAt: number;
  lastPersistAt: number;
  hydrate: () => void;
  tick: () => void;
  saveNow: () => void;
  pull: (count: 1 | 10, rng?: Rng) => PullResult[];
  toggleAdopt: (cardId: string) => boolean;
  adoptOptimal: () => void;
  lightNode: (nodeId: string) => boolean;
  claimObjective: (objectiveId: string) => boolean;
  advanceEra: () => boolean;
  reset: () => void;
  dismissOffline: () => void;
  clearPull: () => void;
};

function initialSave(): SaveV1 {
  return createNewSave();
}

function applyOwnedCard(
  cards: Record<string, OwnedCard>,
  shards: number,
  cardId: string,
  rarity: PullResult['rarity'],
): { result: PullResult; cards: Record<string, OwnedCard>; shards: number } {
  const existing = cards[cardId];
  const isNew = !existing;
  const gained = existing ? RARITY_META[rarity].shards : 0;
  const nextCards = {
    ...cards,
    [cardId]: existing
      ? { ...existing, count: existing.count + 1 }
      : { count: 1, level: 1, adopted: false },
  };
  return {
    result: { cardId, rarity, isNew, shards: gained },
    cards: nextCards,
    shards: shards + gained,
  };
}

export const useGameStore = create<GameStore>((set, get) => ({
  save: initialSave(),
  hydrated: false,
  offlineReport: null,
  lastPull: [],
  lastGift: null,
  lastTickAt: Date.now(),
  lastPersistAt: Date.now(),

  hydrate: () => {
    if (get().hydrated) return;
    const now = Date.now();
    const loaded = loadSave();
    const settled = settleOffline(loaded, now, getProduction(loaded));
    if (settled.report) {
      saveToStorage(settled.save);
    }
    set({
      save: settled.save,
      hydrated: true,
      offlineReport: settled.report,
      lastTickAt: now,
      lastPersistAt: now,
    });
  },

  tick: () => {
    const state = get();
    if (!state.hydrated) return;
    const now = Date.now();
    const delta = Math.max(0, Math.min(now - state.lastTickAt, 5000));
    if (delta <= 0) return;

    const production = getProduction(state.save);
    const gain = scaleResources(production.total, delta / 1000);
    let save: SaveV1 = {
      ...state.save,
      resources: addResources(state.save.resources, gain),
    };
    let lastPersistAt = state.lastPersistAt;

    if (now - lastPersistAt >= 10000) {
      save = { ...save, savedAt: now, lastSeenAt: now };
      saveToStorage(save);
      lastPersistAt = now;
    }

    set({ save, lastTickAt: now, lastPersistAt });
  },

  saveNow: () => {
    const state = get();
    const now = Date.now();
    const save = { ...state.save, savedAt: now, lastSeenAt: now };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
  },

  pull: (count, rng) => {
    const state = get();
    if (!state.hydrated) return [];
    const cost = count * PULL_COST;
    if (state.save.tickets < cost) return [];

    const now = Date.now();
    const isNewbieTen = count === 10 && !state.save.pity.newbieTenUsed;
    const outcome = drawCards({
      pity: state.save.pity,
      pool: ALL_CARDS,
      owned: state.save.cards,
      count,
      rng: rng ?? mulberry32(createSeed()),
      isNewbieTen,
    });

    let cards = { ...state.save.cards };
    let shards = state.save.shards;
    const results: PullResult[] = [];

    for (const draw of outcome.results) {
      const applied = applyOwnedCard(cards, shards, draw.cardId, draw.rarity);
      results.push(applied.result);
      cards = applied.cards;
      shards = applied.shards;
    }

    let gift: PullResult | null = null;
    if (outcome.giftCardId) {
      const giftCard = CARD_MAP.get(outcome.giftCardId);
      if (giftCard) {
        const applied = applyOwnedCard(
          cards,
          shards,
          giftCard.id,
          giftCard.rarity,
        );
        gift = applied.result;
        cards = applied.cards;
        shards = applied.shards;
      }
    }

    const pity: PityState = {
      ...outcome.pity,
      newbieTenUsed: state.save.pity.newbieTenUsed || isNewbieTen,
      fireGiftUsed: state.save.pity.fireGiftUsed || Boolean(gift),
    };

    const save: SaveV1 = {
      ...state.save,
      cards,
      shards,
      tickets: state.save.tickets - cost,
      pity,
      savedAt: now,
      lastSeenAt: now,
    };

    saveToStorage(save);
    set({
      save,
      lastPull: results,
      lastGift: gift,
      lastTickAt: now,
      lastPersistAt: now,
    });
    return results;
  },

  toggleAdopt: (cardId) => {
    const state = get();
    const owned = state.save.cards[cardId];
    const card = CARD_MAP.get(cardId);
    if (!owned || !card) return false;

    if (!owned.adopted) {
      const adoptedInHall = Object.entries(state.save.cards).filter(
        ([id, value]) =>
          value.adopted && CARD_MAP.get(id)?.category === card.category,
      ).length;
      if (adoptedInHall >= getHallSlots(state.save, card.category)) {
        return false;
      }
    }

    const now = Date.now();
    const cards = {
      ...state.save.cards,
      [cardId]: { ...owned, adopted: !owned.adopted },
    };
    const save: SaveV1 = {
      ...state.save,
      cards,
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  adoptOptimal: () => {
    const state = get();
    const optimal = getOptimalAdoption(state.save);
    const cards = Object.fromEntries(
      Object.entries(state.save.cards).map(([id, owned]) => [
        id,
        { ...owned, adopted: optimal.has(id) },
      ]),
    );
    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      cards,
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
  },

  lightNode: (nodeId) => {
    const state = get();
    const node = getNodeById(nodeId);
    if (!node || !canLightNode(node, state.save)) return false;

    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      resources: {
        ...state.save.resources,
        k: state.save.resources.k - node.requires.k,
        m: state.save.resources.m - node.requires.m,
      },
      litNodesByEra: {
        ...state.save.litNodesByEra,
        [String(node.era)]: [...getLitNodes(state.save, node.era), node.id],
      },
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  claimObjective: (objectiveId) => {
    const state = get();
    const objective = getObjective(objectiveId);
    if (
      !state.hydrated ||
      !objective ||
      state.save.claimedObjectives.includes(objectiveId) ||
      !objective.isComplete(state.save)
    ) {
      return false;
    }

    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      tickets: state.save.tickets + objective.reward,
      claimedObjectives: [...state.save.claimedObjectives, objectiveId],
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  advanceEra: () => {
    const state = get();
    if (!state.hydrated || !canAdvanceEra(state.save)) return false;
    const nextEra = getNextEra(state.save.eraId);
    if (!nextEra) return false;

    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      eraId: nextEra.id,
      litNodesByEra: {
        ...state.save.litNodesByEra,
        [String(nextEra.id)]: getLitNodes(state.save, nextEra.id),
      },
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastTickAt: now, lastPersistAt: now });
    return true;
  },

  reset: () => {
    const save = createNewSave();
    clearSave();
    saveToStorage(save);
    const now = Date.now();
    set({
      save,
      hydrated: true,
      offlineReport: null,
      lastPull: [],
      lastGift: null,
      lastTickAt: now,
      lastPersistAt: now,
    });
  },

  dismissOffline: () => set({ offlineReport: null }),
  clearPull: () => set({ lastPull: [], lastGift: null }),
}));
