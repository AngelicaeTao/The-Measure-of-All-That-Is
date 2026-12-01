import type { Era } from '../game/types';

export const ERA1: Era = {
  id: 1,
  name: '蒙昧时代',
  subtitle: '火、语言、石器',
  intro: '遗忘之雾散去，人类从洞穴与篝火旁重新开始。先记住火，再记住彼此。',
  palette: {
    skyTop: '#221910',
    skyBottom: '#4a3423',
    ground: '#3a2a1d',
    accent: '#c79a52',
  },
  baseProduction: { k: 2, m: 1, i: 0.5 },
  nodeTarget: 6,
};

export const ERA2: Era = {
  id: 2,
  name: '青铜时代',
  subtitle: '文字、轮子、历法',
  intro: '炉火映出金属的光泽，符号将被刻下，时间与道路开始拥有新的尺度。',
  palette: {
    skyTop: '#142329',
    skyBottom: '#395c59',
    ground: '#243d37',
    accent: '#83b49c',
  },
  baseProduction: { k: 3, m: 2, i: 1 },
  nodeTarget: 0,
  isPreview: true,
};

export const ERAS: Era[] = [ERA1, ERA2];

export function getEraById(id: number): Era {
  return ERAS.find((era) => era.id === id) ?? ERA1;
}

export function getNextEra(id: number): Era | null {
  return ERAS.find((era) => era.id === id + 1) ?? null;
}
