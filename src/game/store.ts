import { create } from 'zustand';
import type {
  ChronicleEntry,
  ChronicleKind,
  OfflineReport,
  OwnedCard,
  PityState,
  PullResult,
  SaveV1,
} from './types';
import {
  MAX_CARD_LEVEL,
  PULL_COST,
  RELIC_STAGE_MAX,
  RARITY_META,
  SCROLL_MERGE_COST,
  SUPPLY_COOLDOWN_MS,
  SUPPLY_TICKETS,
} from './types';
import { ALL_CARDS, CARD_MAP } from '../content/cards';
import { COMMISSION_MAP, isCommissionClaimed, todayKey } from '../content/commissions';
import { ERA_CHOICE_MAP } from '../content/choices';
import { getNotable } from '../content/notables';
import { getRelic } from '../content/relics';
import { createSeed, mulberry32, type Rng } from './rng';
import { drawCards } from './gacha';
import {
  addResources,
  getHallSlots,
  getHallUpgradeCost,
  getOptimalAdoption,
  getProduction,
  scaleResources,
} from './economy';
import { canLightNode, getLitNodes, getNodeById } from './techTree';
import { getEraById, getNextEra } from '../content/eras';
import { canAdvanceEra, getObjective, isFinalEraComplete } from './progression';
import {
  clearSave,
  createNewSave,
  loadSave,
  saveToStorage,
  settleOffline,
} from './save';

export type InvestigateOutcome = {
  stage: number;
  tickets: number;
  shards: number;
};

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
  claimSupply: (now?: number) => number;
  investigateRelic: (relicId: string) => InvestigateOutcome | null;
  claimCommission: (commissionId: string) => boolean;
  resolveChoice: (choiceId: string, optionId: string) => boolean;
  meetNotable: (notableId: string) => boolean;
  upgradeCard: (cardId: string) => boolean;
  upgradeHall: (category: keyof SaveV1['halls']) => boolean;
  mergeScrolls: () => string | null;
  acknowledgeEnding: () => void;
  noteChronicle: (kind: ChronicleKind, title: string, text: string) => void;
  reset: () => void;
  dismissOffline: () => void;
  clearPull: () => void;
};

function initialSave(): SaveV1 {
  return createNewSave();
}

function makeEntry(
  kind: ChronicleKind,
  title: string,
  text: string,
): ChronicleEntry {
  const at = Date.now();
  return {
    id: `${at}-${Math.random().toString(36).slice(2, 7)}`,
    at,
    kind,
    title,
    text,
  };
}

function pushEntry(save: SaveV1, entry: ChronicleEntry): SaveV1 {
  return { ...save, chronicle: [...save.chronicle, entry].slice(-80) };
}

function applyOwnedCard(
  cards: Record<string, OwnedCard>,
  shards: number,
  scrolls: number,
  cardId: string,
  rarity: PullResult['rarity'],
): {
  result: PullResult;
  cards: Record<string, OwnedCard>;
  shards: number;
  scrolls: number;
} {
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
    scrolls: scrolls + (existing ? 1 : 0),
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
    const eraPool = ALL_CARDS.filter(
      (card) => card.era <= state.save.eraId,
    );
    const pool = eraPool.length > 0 ? eraPool : ALL_CARDS;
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
    let scrolls = state.save.scrolls;
    const results: PullResult[] = [];

    for (const draw of outcome.results) {
      const applied = applyOwnedCard(
        cards,
        shards,
        scrolls,
        draw.cardId,
        draw.rarity,
      );
      results.push(applied.result);
      cards = applied.cards;
      shards = applied.shards;
      scrolls = applied.scrolls;
    }

    let gift: PullResult | null = null;
    if (outcome.giftCardId) {
      const giftCard = CARD_MAP.get(outcome.giftCardId);
      if (giftCard) {
        const applied = applyOwnedCard(
          cards,
          shards,
          scrolls,
          giftCard.id,
          giftCard.rarity,
        );
        gift = applied.result;
        cards = applied.cards;
        shards = applied.shards;
        scrolls = applied.scrolls;
      }
    }

    const pity: PityState = {
      ...outcome.pity,
      newbieTenUsed: state.save.pity.newbieTenUsed || isNewbieTen,
      fireGiftUsed: state.save.pity.fireGiftUsed || Boolean(gift),
    };

    let save: SaveV1 = {
      ...state.save,
      cards,
      shards,
      scrolls,
      tickets: state.save.tickets - cost,
      pity,
      savedAt: now,
      lastSeenAt: now,
    };

    if (count === 10) {
      const highlights = results
        .filter(
          (result) =>
            RARITY_META[result.rarity].order >= RARITY_META.epic.order,
        )
        .map((result) => CARD_MAP.get(result.cardId)?.name)
        .filter((name): name is string => Boolean(name));
      save = pushEntry(
        save,
        makeEntry(
          'cards',
          '十连开封',
          highlights.length > 0
            ? `十份档案里，${highlights.join('、')} 的墨迹仍然清晰。`
            : '十份档案被逐一摊开，大多是熟悉的笔迹。',
        ),
      );
    }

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
    let save: SaveV1 = {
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
    save = pushEntry(
      save,
      makeEntry('tech', `点亮 · ${node.name}`, node.desc),
    );
    if (isFinalEraComplete(save)) {
      const era = getEraById(save.eraId);
      save = pushEntry(
        save,
        makeEntry(
          'era',
          `${era.name}编年 · 已成书`,
          `从第一堆篝火，到${era.subtitle}，你已为这段文明写下完整的一卷。馆藏仍可继续扩充，生产与研究不会停止。`,
        ),
      );
    }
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
    let save: SaveV1 = {
      ...state.save,
      eraId: nextEra.id,
      litNodesByEra: {
        ...state.save.litNodesByEra,
        [String(nextEra.id)]: getLitNodes(state.save, nextEra.id),
      },
      savedAt: now,
      lastSeenAt: now,
    };
    save = pushEntry(
      save,
      makeEntry(
        'era',
        `迈入${nextEra.name}`,
        `${nextEra.intro}`,
      ),
    );
    saveToStorage(save);
    set({ save, lastTickAt: now, lastPersistAt: now });
    return true;
  },

  claimSupply: (now = Date.now()) => {
    const state = get();
    if (!state.hydrated) return 0;
    if (now - state.save.supplyAt < SUPPLY_COOLDOWN_MS) return 0;

    let save: SaveV1 = {
      ...state.save,
      tickets: state.save.tickets + SUPPLY_TICKETS,
      supplyAt: now,
      savedAt: now,
      lastSeenAt: now,
    };
    save = pushEntry(
      save,
      makeEntry(
        'supply',
        '补给入库',
        `档案馆拨付 ${SUPPLY_TICKETS} 张求知券，足够翻检一批新的档案。`,
      ),
    );
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return SUPPLY_TICKETS;
  },

  investigateRelic: (relicId) => {
    const state = get();
    const relic = getRelic(relicId);
    if (!state.hydrated || !relic || relic.era > state.save.eraId) return null;
    const stage = state.save.relicProgress[relicId] ?? 0;
    if (stage >= RELIC_STAGE_MAX) return null;

    const info = relic.stages[stage];
    const reward = info.reward;
    const tickets = reward.tickets ?? 0;
    const shards = reward.shards ?? 0;
    const resources = reward.resources ?? {};
    const now = Date.now();

    let save: SaveV1 = {
      ...state.save,
      tickets: state.save.tickets + tickets,
      shards: state.save.shards + shards,
      resources: {
        k: state.save.resources.k + (resources.k ?? 0),
        m: state.save.resources.m + (resources.m ?? 0),
        i: state.save.resources.i + (resources.i ?? 0),
      },
      relicProgress: {
        ...state.save.relicProgress,
        [relicId]: stage + 1,
      },
      savedAt: now,
      lastSeenAt: now,
    };

    if (stage + 1 >= RELIC_STAGE_MAX) {
      save = pushEntry(
        save,
        makeEntry(
          'relic',
          `调查完成 · ${relic.name}`,
          `${info.text}（${relic.summary}）`,
        ),
      );
    }

    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return { stage: stage + 1, tickets, shards };
  },

  claimCommission: (commissionId) => {
    const state = get();
    const commission = COMMISSION_MAP.get(commissionId);
    const now = Date.now();
    if (
      !state.hydrated ||
      !commission ||
      isCommissionClaimed(state.save, commissionId, now) ||
      !commission.isComplete(state.save)
    ) {
      return false;
    }

    let save: SaveV1 = {
      ...state.save,
      tickets: state.save.tickets + commission.reward.tickets,
      shards: state.save.shards + commission.reward.shards,
      commissions: {
        ...state.save.commissions,
        [commissionId]: todayKey(now),
      },
      savedAt: now,
      lastSeenAt: now,
    };
    save = pushEntry(
      save,
      makeEntry(
        'commission',
        `委托完成 · ${commission.title}`,
        `四院记下了这一笔：${commission.desc}`,
      ),
    );
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  resolveChoice: (choiceId, optionId) => {
    const state = get();
    const choice = ERA_CHOICE_MAP.get(choiceId);
    if (!state.hydrated || !choice || choice.era > state.save.eraId) {
      return false;
    }
    if (state.save.eraChoices[choiceId]) return false;
    const option = choice.options.find((item) => item.id === optionId);
    if (!option) return false;

    const effect = option.effect;
    const now = Date.now();
    let save: SaveV1 = {
      ...state.save,
      tickets: state.save.tickets + (effect.tickets ?? 0),
      shards: state.save.shards + (effect.shards ?? 0),
      resources: {
        k: state.save.resources.k + (effect.resources?.k ?? 0),
        m: state.save.resources.m + (effect.resources?.m ?? 0),
        i: state.save.resources.i + (effect.resources?.i ?? 0),
      },
      eraChoices: {
        ...state.save.eraChoices,
        [choiceId]: optionId,
      },
      savedAt: now,
      lastSeenAt: now,
    };
    save = pushEntry(
      save,
      makeEntry(
        'choice',
        `抉择 · ${choice.title}`,
        `${option.title}：${option.result}`,
      ),
    );
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  meetNotable: (notableId) => {
    const state = get();
    const notable = getNotable(notableId);
    if (
      !state.hydrated ||
      !notable ||
      notable.era > state.save.eraId ||
      state.save.notablesMet.includes(notableId)
    ) {
      return false;
    }

    const now = Date.now();
    let save: SaveV1 = {
      ...state.save,
      tickets: state.save.tickets + notable.reward.tickets,
      shards: state.save.shards + notable.reward.shards,
      notablesMet: [...state.save.notablesMet, notableId],
      savedAt: now,
      lastSeenAt: now,
    };
    save = pushEntry(
      save,
      makeEntry(
        'notable',
        `来访 · ${notable.name}`,
        `「${notable.lines[0]}」`,
      ),
    );
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  upgradeCard: (cardId) => {
    const state = get();
    const owned = state.save.cards[cardId];
    const card = CARD_MAP.get(cardId);
    if (!state.hydrated || !owned || !card) return false;
    if (owned.level >= MAX_CARD_LEVEL) return false;
    const cost = RARITY_META[card.rarity].upgradeShards * owned.level;
    if (state.save.shards < cost) return false;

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

  upgradeHall: (category) => {
    const state = get();
    if (!state.hydrated) return false;
    const level = state.save.halls[category].level;
    if (level >= 5) return false;
    const cost = getHallUpgradeCost(level);
    if (state.save.resources.k < cost.k || state.save.resources.m < cost.m) {
      return false;
    }

    const now = Date.now();
    let save: SaveV1 = {
      ...state.save,
      resources: {
        ...state.save.resources,
        k: state.save.resources.k - cost.k,
        m: state.save.resources.m - cost.m,
      },
      halls: {
        ...state.save.halls,
        [category]: { level: level + 1 },
      },
      savedAt: now,
      lastSeenAt: now,
    };
    save = pushEntry(
      save,
      makeEntry(
        'tech',
        '观测台扩建',
        `${category} 观测台升至 Lv.${level + 1}，多出一个应用位。`,
      ),
    );
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return true;
  },

  mergeScrolls: () => {
    const state = get();
    if (!state.hydrated || state.save.scrolls < SCROLL_MERGE_COST) return null;

    const available = ALL_CARDS.filter(
      (card) =>
        card.era <= state.save.eraId &&
        !state.save.cards[card.id] &&
        (card.rarity === 'common' || card.rarity === 'rare'),
    );
    if (available.length === 0) return null;

    const picked = available[Math.floor(Math.random() * available.length)];
    const now = Date.now();
    let save: SaveV1 = {
      ...state.save,
      scrolls: state.save.scrolls - SCROLL_MERGE_COST,
      cards: {
        ...state.save.cards,
        [picked.id]: { count: 1, level: 1, adopted: false },
      },
      savedAt: now,
      lastSeenAt: now,
    };
    save = pushEntry(
      save,
      makeEntry(
        'cards',
        `残卷合档 · ${picked.name}`,
        '散落的残卷被重新拼合，露出了一份此前未见的档案。',
      ),
    );
    saveToStorage(save);
    set({ save, lastPersistAt: now });
    return picked.id;
  },

  acknowledgeEnding: () => {
    const state = get();
    if (!state.hydrated || !isFinalEraComplete(state.save)) return;
    if (state.save.completedAt > 0) return;
    const now = Date.now();
    const save: SaveV1 = {
      ...state.save,
      completedAt: now,
      savedAt: now,
      lastSeenAt: now,
    };
    saveToStorage(save);
    set({ save, lastPersistAt: now });
  },

  noteChronicle: (kind, title, text) => {
    const state = get();
    if (!state.hydrated) return;
    const save = pushEntry(state.save, makeEntry(kind, title, text));
    saveToStorage(save);
    set({ save });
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
