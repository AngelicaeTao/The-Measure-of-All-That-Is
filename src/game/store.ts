import { create } from 'zustand';
import type {
  Category,
  ChronicleEntry,
  NotableState,
  OfflineReport,
  OwnedCard,
  PityState,
  PullResult,
  Resources,
  SaveV1,
} from './types';
import {
  CHRONICLE_MILESTONES,
  EVENT_PENDING_CAP,
  EVENT_PROGRESS_TARGET,
  FREE_TICKET_AMOUNT,
  PULL_COST,
  RARITY_META,
} from './types';
import { ALL_CARDS, CARD_MAP, NOTABLE_CARDS } from '../content/cards';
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
import { canClaimFreeTickets } from './tickets';
import {
  ensureCommissionState,
  isCommissionComplete,
} from './commissions';
import { getEvent, getEraEvents } from '../content/events';
import { getCommission } from '../content/commissions';
import { getPoiDefinition } from '../content/pois';
import type { NotableEnding } from '../content/notables';
import { hasEventRequirement, isEventOptionAvailable } from './events';
import {
  getActiveNotable,
  getEligibleNotable,
  isNotableOptionAvailable,
} from './notables';
import {
  canGatherPoi,
  canInterpretPoi,
  isPoiUnlocked,
} from './pois';
import { addChronicle, getChronicleMilestoneReward } from './chronicle';
import {
  canSynthesizeCard,
  canUpgradeCard,
  canUpgradeHall,
  getCardUpgradeCost,
  getHallUpgradeCost,
  getSynthesisCandidates,
  SYNTH_SCROLL_COST,
  SYNTH_SHARD_COST,
} from './growth';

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
  claimFreeTickets: () => boolean;
  toggleAdopt: (cardId: string) => boolean;
  adoptOptimal: () => void;
  lightNode: (nodeId: string) => boolean;
  claimObjective: (objectiveId: string) => boolean;
  advanceEra: () => boolean;
  resolveEvent: (eventId: string, optionId: string) => string | null;
  investigatePoi: (propId: string) => boolean;
  interpretPoi: (propId: string) => boolean;
  gatherPoi: (propId: string) => number;
  claimCommission: (commissionId: string) => boolean;
  advanceNotable: (
    optionId: string,
  ) => { done: boolean; ending?: NotableEnding; result: string } | null;
  upgradeCard: (cardId: string) => boolean;
  synthesizeCard: (category: Category) => string | null;
  upgradeHall: (category: Category) => boolean;
  claimChronicleMilestone: (threshold: number) => boolean;
  reset: () => void;
  dismissOffline: () => void;
  clearPull: () => void;
};

function initialSave(): SaveV1 {
  return createNewSave();
}

function applyPartialResources(
  base: Resources,
  delta?: Partial<Resources>,
): Resources {
  if (!delta) return base;
  return {
    k: Math.max(0, base.k + (delta.k ?? 0)),
    m: Math.max(0, base.m + (delta.m ?? 0)),
    i: Math.max(0, base.i + (delta.i ?? 0)),
  };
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

function progressEvents(save: SaveV1, gainedKnowledge: number): SaveV1 {
  const eraEvents = getEraEvents(save.eraId);
  if (eraEvents.length === 0) return save;

  let progress = save.events.progress + Math.max(0, gainedKnowledge);
  const pending = [...save.events.pending];
  const resolved = new Set(save.events.resolved);

  while (
    progress >= EVENT_PROGRESS_TARGET &&
    pending.length < EVENT_PENDING_CAP
  ) {
    const next = eraEvents.find(
      (event) =>
        !resolved.has(event.id) &&
        !pending.includes(event.id) &&
        hasEventRequirement(save, event.requires),
    );
    if (!next) {
      progress = Math.min(progress, EVENT_PROGRESS_TARGET);
      break;
    }
    pending.push(next.id);
    progress -= EVENT_PROGRESS_TARGET;
  }

  if (pending.length >= EVENT_PENDING_CAP) {
    progress = Math.min(progress, EVENT_PROGRESS_TARGET);
  }

  return {
    ...save,
    events: {
      progress,
      pending,
      resolved: save.events.resolved,
    },
  };
}

function spawnNotable(save: SaveV1): SaveV1 {
  if (save.notables.activeId) return save;
  const notable = getEligibleNotable(save);
  if (!notable) return save;
  return {
    ...save,
    notables: {
      ...save.notables,
      activeId: notable.id,
      beatIndex: 0,
      flags: [],
    },
  };
}

function withDailyCommissions(save: SaveV1, now: number): SaveV1 {
  const commissions = ensureCommissionState(save, now);
  if (commissions === save.commissions) return save;
  return { ...save, commissions };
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
    let save = withDailyCommissions(settled.save, now);
    save = spawnNotable(save);
    saveToStorage(save);
    set({
      save,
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
    save = progressEvents(save, gain.k);
    save = withDailyCommissions(save, now);
    save = spawnNotable(save);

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
    const completedNotables = new Set(state.save.notables.completed);
    const pool = [
      ...ALL_CARDS,
      ...NOTABLE_CARDS.filter(
        (card) => card.notableId && completedNotables.has(card.notableId),
      ),
    ];
    const outcome = drawCards({
      pity: state.save.pity,
      pool,
      owned: state.save.cards,
      count,
      rng: rng ?? mulberry32(createSeed()),
      isNewbieTen,
    });

    let cards = { ...state.save.cards };
    let shards = state.save.shards;
    const scrolls = { ...state.save.scrolls };
    const results: PullResult[] = [];

    for (const draw of outcome.results) {
      const applied = applyOwnedCard(cards, shards, draw.cardId, draw.rarity);
      results.push(applied.result);
      cards = applied.cards;
      shards = applied.shards;
      if (!applied.result.isNew) {
        const category = CARD_MAP.get(draw.cardId)?.category;
        if (category) scrolls[category] += 1;
      }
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
        if (!applied.result.isNew) {
          scrolls[giftCard.category] += 1;
        }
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
      scrolls,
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

  claimFreeTickets: () => {
    const state = get();
    if (!state.hydrated) return false;
    const now = Date.now();
    if (!canClaimFreeTickets(state.save, now)) return false;

    const save: SaveV1 = {
      ...state.save,
      tickets: state.save.tickets + FREE_TICKET_AMOUNT,
      freeTicketAt: now,
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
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

  resolveEvent: (eventId, optionId) => {
    const state = get();
    if (!state.hydrated) return null;
    if (!state.save.events.pending.includes(eventId)) return null;

    const event = getEvent(eventId);
    const option = event?.options.find((item) => item.id === optionId);
    if (!event || !option) return null;
    if (!isEventOptionAvailable(state.save, option)) return null;

    const now = Date.now();
    const traitTickets = state.save.notables.traits.includes('trait_flame_ticket')
      ? 1
      : 0;
    let save: SaveV1 = {
      ...state.save,
      resources: applyPartialResources(
        state.save.resources,
        option.effect.resources,
      ),
      tickets:
        state.save.tickets + (option.effect.tickets ?? 0) + traitTickets,
      shards: state.save.shards + (option.effect.shards ?? 0),
      blueprints: state.save.blueprints + (option.effect.blueprints ?? 0),
      events: {
        ...state.save.events,
        pending: state.save.events.pending.filter((id) => id !== eventId),
        resolved: [...state.save.events.resolved, eventId],
      },
      savedAt: now,
      lastSeenAt: now,
    };
    const entry: ChronicleEntry = {
      id: `event:${event.id}`,
      kind: 'event',
      title: event.title,
      text: option.effect.chronicle,
      era: event.era,
      at: now,
    };
    save = addChronicle(save, entry);

    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return option.result;
  },

  investigatePoi: (propId) => {
    const state = get();
    if (!state.hydrated) return false;
    const definition = getPoiDefinition(propId);
    if (!definition) return false;
    if (!isPoiUnlocked(state.save, propId)) return false;
    if (state.save.poi.investigated.includes(propId)) return false;
    if (state.save.resources.k < definition.investigate.cost) return false;

    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      resources: {
        ...state.save.resources,
        k: state.save.resources.k - definition.investigate.cost,
      },
      shards: state.save.shards + definition.investigate.shards,
      poi: {
        ...state.save.poi,
        investigated: [...state.save.poi.investigated, propId],
      },
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  interpretPoi: (propId) => {
    const state = get();
    if (!state.hydrated) return false;
    const definition = getPoiDefinition(propId);
    if (!definition) return false;
    if (!canInterpretPoi(state.save, definition)) return false;

    const now = Date.now();
    let save: SaveV1 = {
      ...state.save,
      resources: applyPartialResources(
        state.save.resources,
        definition.interpret.reward,
      ),
      tickets: state.save.tickets + (definition.interpret.tickets ?? 0),
      shards: state.save.shards + (definition.interpret.shards ?? 0),
      poi: {
        ...state.save.poi,
        interpreted: [...state.save.poi.interpreted, propId],
      },
      savedAt: now,
      lastSeenAt: now,
    };
    save = addChronicle(save, {
      id: `poi:${propId}`,
      kind: 'poi',
      title: definition.title,
      text: definition.interpret.chronicle,
      era: definition.era,
      at: now,
    });

    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  gatherPoi: (propId) => {
    const state = get();
    if (!state.hydrated) return 0;
    if (!canGatherPoi(state.save, propId)) return 0;

    const now = Date.now();
    const shards = 5;
    const save: SaveV1 = {
      ...state.save,
      shards: state.save.shards + shards,
      poi: {
        ...state.save.poi,
        gatheredAt: {
          ...state.save.poi.gatheredAt,
          [propId]: now,
        },
      },
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return shards;
  },

  claimCommission: (commissionId) => {
    const state = get();
    if (!state.hydrated) return false;
    if (!state.save.commissions.ids.includes(commissionId)) return false;
    if (state.save.commissions.claimed.includes(commissionId)) return false;
    const commission = getCommission(commissionId);
    if (!commission || !isCommissionComplete(state.save, commission)) {
      return false;
    }

    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      tickets: state.save.tickets + commission.tickets,
      shards: state.save.shards + (commission.shards ?? 0),
      blueprints: state.save.blueprints + (commission.blueprints ?? 0),
      commissions: {
        ...state.save.commissions,
        claimed: [...state.save.commissions.claimed, commissionId],
      },
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  advanceNotable: (optionId) => {
    const state = get();
    if (!state.hydrated) return null;
    const notable = getActiveNotable(state.save);
    if (!notable) return null;
    const beat = notable.beats[state.save.notables.beatIndex];
    const option = beat?.options.find((item) => item.id === optionId);
    if (!beat || !option) return null;
    if (!isNotableOptionAvailable(state.save, option)) return null;

    const now = Date.now();
    const isLastBeat =
      state.save.notables.beatIndex >= notable.beats.length - 1;

    let save: SaveV1 = {
      ...state.save,
      resources: applyPartialResources(
        state.save.resources,
        option.resources,
      ),
      tickets: state.save.tickets + (option.tickets ?? 0),
      shards: state.save.shards + (option.shards ?? 0),
      notables: {
        ...state.save.notables,
        flags: option.flag
          ? [...state.save.notables.flags, option.flag]
          : state.save.notables.flags,
        beatIndex: state.save.notables.beatIndex + 1,
      },
      savedAt: now,
      lastSeenAt: now,
    };

    if (!isLastBeat) {
      saveToStorage(save);
      set({ save, lastPersistAt: now });
      return { done: false, result: option.result };
    }

    const ending =
      notable.endings.find((item) => item.id === option.endingId) ??
      notable.endings[0];
    if (!ending) return null;

    const traits = save.notables.traits.includes(ending.trait)
      ? save.notables.traits
      : [...save.notables.traits, ending.trait];
    const card = CARD_MAP.get(notable.cardId);
    const cards = card
      ? {
          ...save.cards,
          [card.id]: save.cards[card.id]
            ? { ...save.cards[card.id], count: save.cards[card.id].count + 1 }
            : { count: 1, level: 1, adopted: false },
        }
      : save.cards;

    const notables: NotableState = {
      ...save.notables,
      activeId: null,
      beatIndex: 0,
      flags: [],
      completed: [...save.notables.completed, notable.id],
      traits,
    };

    save = {
      ...save,
      cards,
      notables,
    };
    save = addChronicle(save, {
      id: `notable:${notable.id}`,
      kind: 'notable',
      title: `${notable.name} · ${notable.epithet}`,
      text: ending.line,
      era: notable.era,
      at: now,
    });

    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return { done: true, ending, result: option.result };
  },

  upgradeCard: (cardId) => {
    const state = get();
    if (!state.hydrated) return false;
    const card = CARD_MAP.get(cardId);
    const owned = state.save.cards[cardId];
    if (!card || !owned || !canUpgradeCard(state.save, cardId)) return false;

    const cost = getCardUpgradeCost(card, owned.level);
    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      shards: state.save.shards - cost,
      cards: {
        ...state.save.cards,
        [cardId]: { ...owned, level: owned.level + 1 },
      },
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  synthesizeCard: (category) => {
    const state = get();
    if (!state.hydrated || !canSynthesizeCard(state.save, category)) {
      return null;
    }
    const candidates = getSynthesisCandidates(state.save, category);
    if (candidates.length === 0) return null;
    const card = candidates[Math.floor(Math.random() * candidates.length)];

    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      shards: state.save.shards - SYNTH_SHARD_COST,
      scrolls: {
        ...state.save.scrolls,
        [category]: state.save.scrolls[category] - SYNTH_SCROLL_COST,
      },
      cards: {
        ...state.save.cards,
        [card.id]: { count: 1, level: 1, adopted: false },
      },
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return card.id;
  },

  upgradeHall: (category) => {
    const state = get();
    if (!state.hydrated || !canUpgradeHall(state.save, category)) {
      return false;
    }
    const level = state.save.halls[category].level;
    const cost = getHallUpgradeCost(level);
    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      resources: {
        ...state.save.resources,
        m: state.save.resources.m - cost.m,
        i: state.save.resources.i - cost.i,
      },
      blueprints: state.save.blueprints - cost.blueprints,
      halls: {
        ...state.save.halls,
        [category]: { level: level + 1 },
      },
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  claimChronicleMilestone: (threshold) => {
    const state = get();
    if (!state.hydrated) return false;
    if (!CHRONICLE_MILESTONES.includes(threshold)) return false;
    if (state.save.chronicleMilestones.includes(threshold)) return false;
    if (state.save.chronicle.length < threshold) return false;
    const reward = getChronicleMilestoneReward(threshold);
    if (reward <= 0) return false;

    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      tickets: state.save.tickets + reward,
      chronicleMilestones: [...state.save.chronicleMilestones, threshold],
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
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
