import type { TechNode } from '../game/types';

export const M2_NODE_IDS = [
  'n1_01',
  'n1_03',
  'n1_05',
  'n1_07',
  'n1_09',
  'n1_10',
];

export const TECH_NODES: TechNode[] = [
  {
    id: 'n1_01',
    name: '火种控制',
    era: 1,
    lane: 'science',
    kind: 'key',
    requires: {
      cardIds: ['sci_fire'],
      k: 120,
      m: 30,
    },
    effect: { resource: 'k', pct: 0.05 },
    unlocksProp: 'fire',
    desc: '保存火种、控制燃烧，让夜晚与寒冷不再完全支配人类。',
  },
  {
    id: 'n1_03',
    name: '石器工艺',
    era: 1,
    lane: 'engineering',
    kind: 'base',
    requires: {
      cardIds: ['eng_stone'],
      k: 310,
      m: 80,
    },
    effect: { resource: 'm', pct: 0.08 },
    unlocksProp: 'stoneTools',
    desc: '从拣选石料走向有计划的打制，工具开始被稳定地复制。',
  },
  {
    id: 'n1_05',
    name: '语言的诞生',
    era: 1,
    lane: 'humanities',
    kind: 'key',
    requires: {
      cardIds: ['hum_language'],
      k: 790,
      m: 200,
    },
    effect: { resource: 'i', pct: 0.1 },
    unlocksProp: 'crowdGoods',
    desc: '语言让经验可以离开个体，知识第一次能跨代累积。',
  },
  {
    id: 'n1_07',
    name: '万物有灵',
    era: 1,
    lane: 'philosophy',
    kind: 'base',
    requires: {
      cardIds: ['phi_animism'],
      k: 2010,
      m: 500,
    },
    effect: { resource: 'k', pct: 0.08 },
    unlocksProp: 'totemMask',
    desc: '把灵魂赋予山川与动物，世界从此成为需要被理解的整体。',
  },
  {
    id: 'n1_09',
    name: '围炉叙事',
    era: 1,
    lane: 'cross',
    crossLanes: ['science', 'humanities'],
    kind: 'synergy',
    requires: {
      cardIds: ['sci_fire', 'hum_language'],
      k: 5150,
      m: 1290,
    },
    effect: { resource: 'k', pct: 0.15 },
    desc: '火堆旁的讲述，把语言变成记忆，把记忆变成传统。',
  },
  {
    id: 'n1_10',
    name: '仪式性器物',
    era: 1,
    lane: 'cross',
    crossLanes: ['engineering', 'philosophy'],
    kind: 'synergy',
    requires: {
      cardIds: ['eng_stone', 'phi_animism'],
      k: 8250,
      m: 2060,
    },
    effect: { resource: 'i', pct: 0.15 },
    unlocksProp: 'altarDance',
    desc: '当工具被赋予仪式意义，技术开始承担社会与信仰的功能。',
  },
];

export const NODE_MAP = new Map(TECH_NODES.map((node) => [node.id, node]));

export function getNode(id: string): TechNode | undefined {
  return NODE_MAP.get(id);
}
