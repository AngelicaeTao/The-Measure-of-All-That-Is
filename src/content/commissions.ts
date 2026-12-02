import type { Category, SaveV1 } from '../game/types';
import { CARD_MAP } from './cards';

export type Commission = {
  id: string;
  category: Category;
  title: string;
  desc: string;
  reward: { tickets: number; shards: number };
  isComplete: (save: SaveV1) => boolean;
};

function adoptedIn(save: SaveV1, category: Category): number {
  return Object.entries(save.cards).filter(
    ([id, owned]) =>
      owned.adopted && CARD_MAP.get(id)?.category === category,
  ).length;
}

export const COMMISSIONS: Commission[] = [
  {
    id: 'com_science',
    category: 'science',
    title: '格致院 · 校订星表',
    desc: '采用 2 张理科档案，让观测有据可依。',
    reward: { tickets: 6, shards: 60 },
    isComplete: (save) => adoptedIn(save, 'science') >= 2,
  },
  {
    id: 'com_engineering',
    category: 'engineering',
    title: '天工坊 · 清点器具',
    desc: '收录 3 张工科档案，为工坊备齐图样。',
    reward: { tickets: 6, shards: 60 },
    isComplete: (save) =>
      Object.keys(save.cards).filter(
        (id) => CARD_MAP.get(id)?.category === 'engineering',
      ).length >= 3,
  },
  {
    id: 'com_humanities',
    category: 'humanities',
    title: '人文馆 · 整理口述',
    desc: '调查 1 处遗物，把传闻写进纪事。',
    reward: { tickets: 6, shards: 60 },
    isComplete: (save) => Object.keys(save.relicProgress).length >= 1,
  },
  {
    id: 'com_philosophy',
    category: 'philosophy',
    title: '思辨阁 · 设问',
    desc: '采用 1 张哲学档案，提出一个可以争论的问题。',
    reward: { tickets: 6, shards: 60 },
    isComplete: (save) => adoptedIn(save, 'philosophy') >= 2,
  },
];

export const COMMISSION_MAP = new Map(
  COMMISSIONS.map((commission) => [commission.id, commission]),
);

export function todayKey(now: number): string {
  const date = new Date(now);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

export function isCommissionClaimed(
  save: SaveV1,
  id: string,
  now = Date.now(),
): boolean {
  return save.commissions[id] === todayKey(now);
}
