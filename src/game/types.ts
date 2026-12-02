export type Category = 'science' | 'engineering' | 'humanities' | 'philosophy';

export const CATEGORIES: Category[] = [
  'science',
  'engineering',
  'humanities',
  'philosophy',
];

export type CategoryMeta = {
  name: string;
  hall: string;
  color: string;
  glyph: string;
  motto: string;
};

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  science: {
    name: '理科',
    hall: '格致院',
    color: 'var(--indigo)',
    glyph: '理',
    motto: '格物致知',
  },
  engineering: {
    name: '工科',
    hall: '天工坊',
    color: 'var(--patina)',
    glyph: '工',
    motto: '制器利用',
  },
  humanities: {
    name: '文科',
    hall: '人文馆',
    color: 'var(--seal)',
    glyph: '文',
    motto: '观乎人文',
  },
  philosophy: {
    name: '哲学',
    hall: '思辨阁',
    color: 'var(--gold)',
    glyph: '哲',
    motto: '爱智求真',
  },
};

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'foundational';

export const RARITIES: Rarity[] = [
  'common',
  'rare',
  'epic',
  'legendary',
  'foundational',
];

export type RarityMeta = {
  name: string;
  color: string;
  base: number;
  shards: number;
  upgradeShards: number;
  order: number;
  pullRate: number;
};

export const RARITY_META: Record<Rarity, RarityMeta> = {
  common: {
    name: '常见',
    color: 'var(--rarity-common)',
    base: 0.5,
    shards: 5,
    upgradeShards: 20,
    order: 0,
    pullRate: 0.55,
  },
  rare: {
    name: '罕见',
    color: 'var(--rarity-rare)',
    base: 1.2,
    shards: 15,
    upgradeShards: 60,
    order: 1,
    pullRate: 0.3,
  },
  epic: {
    name: '珍稀',
    color: 'var(--rarity-epic)',
    base: 3,
    shards: 50,
    upgradeShards: 200,
    order: 2,
    pullRate: 0.11,
  },
  legendary: {
    name: '传世',
    color: 'var(--rarity-legendary)',
    base: 8,
    shards: 200,
    upgradeShards: 600,
    order: 3,
    pullRate: 0.035,
  },
  foundational: {
    name: '奠基',
    color: 'var(--rarity-foundational)',
    base: 25,
    shards: 1000,
    upgradeShards: 2000,
    order: 4,
    pullRate: 0.005,
  },
};

export type Resources = {
  k: number;
  m: number;
  i: number;
};

export const emptyResources = (): Resources => ({ k: 0, m: 0, i: 0 });

export type ResourceKey = keyof Resources;

export const RESOURCE_META: Record<
  ResourceKey,
  { name: string; short: string; glyph: string }
> = {
  k: { name: '知识', short: 'K', glyph: '知' },
  m: { name: '材料', short: 'M', glyph: '材' },
  i: { name: '影响力', short: 'I', glyph: '望' },
};

export type CardType = 'discovery' | 'theory' | 'artifact' | 'figure' | 'idea';

export const CARD_TYPE_LABEL: Record<CardType, string> = {
  discovery: '发现',
  theory: '理论',
  artifact: '器物',
  figure: '人物',
  idea: '思想',
};

export type Card = {
  id: string;
  name: string;
  type: CardType;
  category: Category;
  discipline: string;
  era: number;
  rarity: Rarity;
  year: string;
  region: string;
  quote?: string;
  desc: string;
  note?: string;
  output?: Partial<Resources>;
  synergy?: string[];
  tags: string[];
  art: string;
  propId?: string;
  revealLine?: string;
  notableId?: string;
};

export type TechNode = {
  id: string;
  name: string;
  era: number;
  lane: Category | 'cross';
  crossLanes?: Category[];
  kind: 'base' | 'key' | 'synergy';
  requires: {
    cardIds?: string[];
    anyOf?: string[];
    nodes?: string[];
    k: number;
    m: number;
  };
  effect: {
    resource: ResourceKey;
    pct: number;
  };
  unlocksProp?: string;
  desc: string;
};

export type Era = {
  id: number;
  name: string;
  subtitle: string;
  intro: string;
  palette: {
    skyTop: string;
    skyBottom: string;
    ground: string;
    accent: string;
  };
  baseProduction: Resources;
  nodeTarget: number;
  isPreview?: boolean;
};

export type SceneLayer = 'far' | 'mid' | 'near' | 'fore';

export type SceneProp = {
  id: string;
  name: string;
  layer: SceneLayer;
  x: number;
  y: number;
  scale: number;
  sourceCards: string[];
  upgradeByNode?: string;
  artId: string;
};

export type OwnedCard = {
  count: number;
  level: number;
  adopted: boolean;
};

export type PityState = {
  sinceEpic: number;
  sinceLegendary: number;
  sinceFoundational: number;
  totalPulls: number;
  newbieTenUsed: boolean;
  fireGiftUsed: boolean;
};

export type HallState = {
  level: number;
};

export type Halls = Record<Category, HallState>;

export type EventState = {
  progress: number;
  pending: string[];
  resolved: string[];
};

export type PoiState = {
  investigated: string[];
  interpreted: string[];
  gatheredAt: Record<string, number>;
};

export type CommissionState = {
  dayKey: string;
  ids: string[];
  baseline: Record<string, number>;
  claimed: string[];
};

export type NotableState = {
  activeId: string | null;
  beatIndex: number;
  flags: string[];
  completed: string[];
  traits: string[];
};

export type ChronicleKind = 'event' | 'poi' | 'notable' | 'commission';

export type ChronicleEntry = {
  id: string;
  kind: ChronicleKind;
  title: string;
  text: string;
  era: number;
  at: number;
};

export type Scrolls = Record<Category, number>;

export type SaveV1 = {
  version: 1;
  savedAt: number;
  createdAt: number;
  resources: Resources;
  tickets: number;
  shards: number;
  cards: Record<string, OwnedCard>;
  eraId: number;
  litNodesByEra: Record<string, string[]>;
  claimedObjectives: string[];
  halls: Halls;
  pity: PityState;
  events: EventState;
  poi: PoiState;
  commissions: CommissionState;
  notables: NotableState;
  chronicle: ChronicleEntry[];
  chronicleMilestones: number[];
  scrolls: Scrolls;
  blueprints: number;
  freeTicketAt: number;
  lastSeenAt: number;
  settings: {
    reducedMotion: 'auto' | 'on' | 'off';
  };
};

export type PullResult = {
  cardId: string;
  rarity: Rarity;
  isNew: boolean;
  shards: number;
};

export type OfflineReport = {
  seconds: number;
  resources: Resources;
  capped: boolean;
};

export const HALL_SLOTS = 3;
export const HALL_MAX_LEVEL = 5;
export const PULL_COST = 1;
export const MAX_OFFLINE_SECONDS = 8 * 60 * 60;
export const OFFLINE_EFFICIENCY = 0.5;

export const FREE_TICKET_AMOUNT = 30;
export const FREE_TICKET_INTERVAL = 8 * 60 * 60 * 1000;
export const EVENT_PROGRESS_TARGET = 2500;
export const EVENT_PENDING_CAP = 2;
export const COMMISSION_COUNT = 3;
export const COMMISSION_RESET_HOUR = 4;
export const POI_GATHER_COOLDOWN = 6 * 60 * 60 * 1000;
export const CARD_MAX_LEVEL = 5;
export const CHRONICLE_MILESTONES = [6, 12, 18];
export const SYNERGY_BONUS = 1.5;
export const SYNERGY_BONUS_UPGRADED = 1.6;

export const CARD_LEVEL_MULT = [1, 1.25, 1.5, 1.8, 2.2];
export const HALL_LEVEL_MULT = [1, 1.15, 1.3, 1.5, 1.7];
export const ERA_MULTIPLIERS = [
  1, 1.5, 2.2, 3.2, 4.6, 6.5, 9, 12.5, 17, 24, 33,
];

export function formatAmount(value: number): string {
  if (!Number.isFinite(value)) return '0';
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`;
  }
  if (value >= 10_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  if (value >= 100) return `${Math.floor(value)}`;
  return value.toFixed(1).replace(/\.0$/, '');
}

export function formatRate(value: number): string {
  if (value >= 100) return `${Math.floor(value)}`;
  return value.toFixed(1);
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h} 小时 ${m} 分`;
  if (m > 0) return `${m} 分 ${s % 60} 秒`;
  return `${s} 秒`;
}
