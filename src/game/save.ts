import type {
  Category,
  ChronicleEntry,
  ChronicleKind,
  CommissionState,
  EventState,
  Halls,
  NotableState,
  OfflineReport,
  OwnedCard,
  PityState,
  PoiState,
  Resources,
  SaveV1,
  Scrolls,
} from './types';
import {
  CATEGORIES,
  HALL_SLOTS,
  MAX_OFFLINE_SECONDS,
  OFFLINE_EFFICIENCY,
  emptyResources,
} from './types';
import { addResources, scaleResources, type Production } from './economy';
import { CARD_MAP } from '../content/cards';
import { ERAS } from '../content/eras';
import { TECH_NODES } from '../content/nodes';

export const SAVE_KEY = 'wanshu:save:v1';
export const SAVE_BACKUP_KEY = 'wanshu:save:backup';

export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export function createNewSave(now: number = Date.now()): SaveV1 {
  const halls = CATEGORIES.reduce((acc, category) => {
    acc[category] = { level: 1 };
    return acc;
  }, {} as Halls);

  return {
    version: 1,
    savedAt: now,
    createdAt: now,
    resources: emptyResources(),
    tickets: 30,
    shards: 0,
    cards: {},
    eraId: 1,
    litNodesByEra: { '1': [] },
    claimedObjectives: [],
    halls,
    pity: {
      sinceEpic: 0,
      sinceLegendary: 0,
      sinceFoundational: 0,
      totalPulls: 0,
      newbieTenUsed: false,
      fireGiftUsed: false,
    },
    events: {
      progress: 0,
      pending: [],
      resolved: [],
    },
    poi: {
      investigated: [],
      interpreted: [],
      gatheredAt: {},
    },
    commissions: {
      dayKey: '',
      ids: [],
      baseline: {},
      claimed: [],
    },
    notables: {
      activeId: null,
      beatIndex: 0,
      flags: [],
      completed: [],
      traits: [],
    },
    chronicle: [],
    chronicleMilestones: [],
    scrolls: {
      science: 0,
      engineering: 0,
      humanities: 0,
      philosophy: 0,
    },
    blueprints: 0,
    freeTicketAt: 0,
    lastSeenAt: now,
    settings: {
      reducedMotion: 'auto',
    },
  };
}

function safeNumber(value: unknown, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.min(max, Math.max(min, num));
}

function sanitizeResources(raw: unknown): Resources {
  const obj = (raw ?? {}) as Partial<Resources>;
  return {
    k: safeNumber(obj.k, 0),
    m: safeNumber(obj.m, 0),
    i: safeNumber(obj.i, 0),
  };
}

function sanitizeCards(raw: unknown): Record<string, OwnedCard> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, OwnedCard> = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!CARD_MAP.has(id) || !value || typeof value !== 'object') continue;
    const obj = value as Record<string, unknown>;
    const count = Math.floor(safeNumber(obj.count, 0));
    if (count <= 0) continue;
    result[id] = {
      count,
      level: Math.floor(safeNumber(obj.level, 1, 1, 5)),
      adopted: Boolean(obj.adopted),
    };
  }
  return result;
}

function sanitizeHalls(raw: unknown): Halls {
  const obj = (raw ?? {}) as Record<string, unknown>;
  return CATEGORIES.reduce((acc, category) => {
    const value = obj[category];
    const level =
      value && typeof value === 'object'
        ? safeNumber((value as { level?: unknown }).level, 1, 1, 5)
        : 1;
    acc[category] = { level: Math.floor(level) };
    return acc;
  }, {} as Halls);
}

function sanitizePity(raw: unknown): PityState {
  const obj = (raw ?? {}) as Partial<PityState>;
  return {
    sinceEpic: Math.floor(safeNumber(obj.sinceEpic, 0)),
    sinceLegendary: Math.floor(safeNumber(obj.sinceLegendary, 0)),
    sinceFoundational: Math.floor(safeNumber(obj.sinceFoundational, 0)),
    totalPulls: Math.floor(safeNumber(obj.totalPulls, 0)),
    newbieTenUsed: Boolean(obj.newbieTenUsed),
    fireGiftUsed: Boolean(obj.fireGiftUsed),
  };
}

function sanitizeLitNodesByEra(raw: unknown, legacy: unknown): Record<string, string[]> {
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const legacyNodes = Array.isArray(legacy) ? legacy : [];

  return ERAS.reduce((acc, era) => {
    const stored = source[String(era.id)];
    const values = [
      ...(era.id === 1 ? legacyNodes : []),
      ...(Array.isArray(stored) ? stored : []),
    ];
    acc[String(era.id)] = [
      ...new Set(
        values.filter(
          (id): id is string =>
            typeof id === 'string' &&
            TECH_NODES.some((node) => node.id === id && node.era === era.id),
        ),
      ),
    ];
    return acc;
  }, {} as Record<string, string[]>);
}

function sanitizeClaimedObjectives(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((id): id is string => typeof id === 'string'))];
}

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((id): id is string => typeof id === 'string'))];
}

function sanitizeNumberArray(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  return [
    ...new Set(
      raw
        .map((value) => (typeof value === 'number' ? value : Number(value)))
        .filter((value) => Number.isFinite(value))
        .map((value) => Math.floor(value)),
    ),
  ];
}

function sanitizeNumberRecord(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    result[key] = safeNumber(value, 0);
  }
  return result;
}

function sanitizeEvents(raw: unknown): EventState {
  const obj = (raw ?? {}) as Partial<EventState>;
  return {
    progress: safeNumber(obj.progress, 0),
    pending: sanitizeStringArray(obj.pending),
    resolved: sanitizeStringArray(obj.resolved),
  };
}

function sanitizePoi(raw: unknown): PoiState {
  const obj = (raw ?? {}) as Partial<PoiState>;
  return {
    investigated: sanitizeStringArray(obj.investigated),
    interpreted: sanitizeStringArray(obj.interpreted),
    gatheredAt: sanitizeNumberRecord(obj.gatheredAt),
  };
}

function sanitizeCommissions(raw: unknown): CommissionState {
  const obj = (raw ?? {}) as Partial<CommissionState>;
  return {
    dayKey: typeof obj.dayKey === 'string' ? obj.dayKey : '',
    ids: sanitizeStringArray(obj.ids),
    baseline: sanitizeNumberRecord(obj.baseline),
    claimed: sanitizeStringArray(obj.claimed),
  };
}

function sanitizeNotables(raw: unknown): NotableState {
  const obj = (raw ?? {}) as Partial<NotableState>;
  return {
    activeId: typeof obj.activeId === 'string' ? obj.activeId : null,
    beatIndex: Math.floor(safeNumber(obj.beatIndex, 0)),
    flags: sanitizeStringArray(obj.flags),
    completed: sanitizeStringArray(obj.completed),
    traits: sanitizeStringArray(obj.traits),
  };
}

const CHRONICLE_KINDS: ChronicleKind[] = [
  'event',
  'poi',
  'notable',
  'commission',
];

function sanitizeChronicle(raw: unknown): ChronicleEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: ChronicleEntry[] = [];
  const seen = new Set<string>();
  for (const value of raw) {
    if (!value || typeof value !== 'object') continue;
    const obj = value as Partial<ChronicleEntry>;
    if (
      typeof obj.id !== 'string' ||
      typeof obj.title !== 'string' ||
      typeof obj.text !== 'string' ||
      seen.has(obj.id)
    ) {
      continue;
    }
    const kind = CHRONICLE_KINDS.includes(obj.kind as ChronicleKind)
      ? (obj.kind as ChronicleKind)
      : 'event';
    entries.push({
      id: obj.id,
      kind,
      title: obj.title,
      text: obj.text,
      era: Math.floor(safeNumber(obj.era, 1, 1)),
      at: safeNumber(obj.at, 0),
    });
    seen.add(obj.id);
  }
  return entries;
}

function sanitizeScrolls(raw: unknown): Scrolls {
  const obj = (raw ?? {}) as Record<string, unknown>;
  return CATEGORIES.reduce((acc, category) => {
    acc[category] = Math.floor(safeNumber(obj[category], 0));
    return acc;
  }, {} as Scrolls);
}

export function sanitizeSave(raw: unknown, now: number = Date.now()): SaveV1 {
  const base = createNewSave(now);
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  const settings = (obj.settings ?? {}) as Record<string, unknown>;
  const reducedMotion =
    settings.reducedMotion === 'on' || settings.reducedMotion === 'off'
      ? settings.reducedMotion
      : 'auto';

  const requestedEraId = Math.floor(
    safeNumber(obj.eraId, 1, 1, ERAS[ERAS.length - 1].id),
  );
  const eraId = ERAS.some((era) => era.id === requestedEraId) ? requestedEraId : 1;
  const litNodesByEra = sanitizeLitNodesByEra(obj.litNodesByEra, obj.litNodes);
  const claimedObjectives = sanitizeClaimedObjectives(obj.claimedObjectives);

  return {
    ...base,
    version: 1,
    savedAt: safeNumber(obj.savedAt, base.savedAt),
    createdAt: safeNumber(obj.createdAt, base.createdAt),
    resources: sanitizeResources(obj.resources),
    tickets: Math.floor(safeNumber(obj.tickets, base.tickets)),
    shards: Math.floor(safeNumber(obj.shards, 0)),
    cards: sanitizeCards(obj.cards),
    eraId,
    litNodesByEra,
    claimedObjectives,
    halls: sanitizeHalls(obj.halls),
    pity: sanitizePity(obj.pity),
    events: sanitizeEvents(obj.events),
    poi: sanitizePoi(obj.poi),
    commissions: sanitizeCommissions(obj.commissions),
    notables: sanitizeNotables(obj.notables),
    chronicle: sanitizeChronicle(obj.chronicle),
    chronicleMilestones: sanitizeNumberArray(obj.chronicleMilestones),
    scrolls: sanitizeScrolls(obj.scrolls),
    blueprints: Math.floor(safeNumber(obj.blueprints, 0)),
    freeTicketAt: safeNumber(obj.freeTicketAt, 0),
    lastSeenAt: safeNumber(obj.lastSeenAt, base.lastSeenAt),
    settings: { reducedMotion },
  };
}

export function migrateSave(raw: unknown, now: number = Date.now()): SaveV1 {
  if (!raw || typeof raw !== 'object') return createNewSave(now);
  const version = (raw as { version?: unknown }).version;
  switch (version) {
    case 1:
      return sanitizeSave(raw, now);
    case 0:
    case undefined:
      // 兼容早期无版本号的存档。
      return sanitizeSave({ ...(raw as object), version: 1 }, now);
    default:
      return sanitizeSave({ ...(raw as object), version: 1 }, now);
  }
}

export function serializeSave(save: SaveV1): string {
  return JSON.stringify(save);
}

export function deserializeSave(raw: string | null, now: number = Date.now()): SaveV1 {
  if (!raw) return createNewSave(now);
  try {
    return migrateSave(JSON.parse(raw), now);
  } catch {
    return createNewSave(now);
  }
}

function safeStorage(): StorageLike | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    return null;
  }
  return null;
}

export function loadSave(storage: StorageLike | null = safeStorage()): SaveV1 {
  if (!storage) return createNewSave();
  let raw: string | null = null;
  try {
    raw = storage.getItem(SAVE_KEY);
  } catch {
    return createNewSave();
  }
  if (!raw) return createNewSave();

  try {
    const parsed = JSON.parse(raw);
    return migrateSave(parsed);
  } catch {
    try {
      storage.setItem(SAVE_BACKUP_KEY, raw);
    } catch {
      // 忽略备份失败，保证游戏仍可启动。
    }
    return createNewSave();
  }
}

export function saveToStorage(
  save: SaveV1,
  storage: StorageLike | null = safeStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(SAVE_KEY, serializeSave(save));
    return true;
  } catch {
    return false;
  }
}

export function clearSave(storage: StorageLike | null = safeStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(SAVE_KEY);
  } catch {
    // 忽略。
  }
}

export function settleOffline(
  save: SaveV1,
  now: number,
  production: Production,
): { save: SaveV1; report: OfflineReport | null } {
  const elapsedMs = now - save.lastSeenAt;
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return { save: { ...save, lastSeenAt: now }, report: null };
  }

  const capped = elapsedMs > MAX_OFFLINE_SECONDS * 1000;
  const seconds = Math.min(elapsedMs / 1000, MAX_OFFLINE_SECONDS);
  const efficiency =
    OFFLINE_EFFICIENCY +
    (save.notables.traits.includes('trait_flame_offline') ? 0.05 : 0);
  const gained = scaleResources(production.total, seconds * efficiency);
  const next: SaveV1 = {
    ...save,
    resources: addResources(save.resources, gained),
    lastSeenAt: now,
    savedAt: now,
  };
  const report: OfflineReport | null =
    seconds >= 60 ? { seconds, resources: gained, capped } : null;
  return { save: next, report };
}

export function getHallSlotCount(save: SaveV1, category: Category): number {
  return HALL_SLOTS + (save.halls[category].level - 1);
}
