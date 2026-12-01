import type { Era } from '../game/types';

export const ERA1: Era = {
  id: 1,
  name: '蒙昧时代',
  subtitle: '火、语言、石器',
  intro: '遗忘之雾散去，人类从洞穴与篝火旁重新开始。先记住火，再记住彼此。',
  palette: {
    skyTop: '#d9b57c',
    skyBottom: '#8c7257',
    ground: '#7d6748',
    accent: '#b08a4a',
  },
  baseProduction: { k: 2, m: 1, i: 0.5 },
  nodeTarget: 6,
};

export const ERA2_PREVIEW = {
  id: 2,
  name: '青铜时代',
  subtitle: '文字、轮子、历法',
} as const;

export const CURRENT_ERA = ERA1;
export const NEXT_ERA_NAME = ERA2_PREVIEW.name;
