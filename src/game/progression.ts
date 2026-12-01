import { ERA1, getEraById, getNextEra } from '../content/eras';
import { getAdoptedCardIds } from './economy';
import { getLitNodes } from './techTree';
import type { SaveV1 } from './types';

export type ObjectiveTarget = 'gacha' | 'civilization' | 'tech';

export type Objective = {
  id: string;
  title: string;
  desc: string;
  reward: number;
  target: ObjectiveTarget;
  isComplete: (save: SaveV1) => boolean;
};

export const OBJECTIVES: Objective[] = [
  {
    id: 'era1_first_pull',
    title: '完成首次抽卡',
    desc: '收录第一份文明档案',
    reward: 5,
    target: 'gacha',
    isComplete: (save) => save.pity.totalPulls >= 1,
  },
  {
    id: 'era1_adopt_two',
    title: '采用 2 张新技术',
    desc: '让档案进入殿堂与场景',
    reward: 8,
    target: 'civilization',
    isComplete: (save) => getAdoptedCardIds(save).size >= 2,
  },
  {
    id: 'era1_first_light',
    title: '点亮首个科技节点',
    desc: '让知识转化为文明的基石',
    reward: 10,
    target: 'tech',
    isComplete: (save) => getLitNodes(save, ERA1.id).length >= 1,
  },
  {
    id: 'era1_six_lights',
    title: '点亮 6 个蒙昧节点',
    desc: '完成时代目标，开启青铜纪元',
    reward: 20,
    target: 'tech',
    isComplete: (save) => getLitNodes(save, ERA1.id).length >= ERA1.nodeTarget,
  },
];

export function getObjective(id: string): Objective | undefined {
  return OBJECTIVES.find((objective) => objective.id === id);
}

export function canAdvanceEra(save: SaveV1): boolean {
  const era = getEraById(save.eraId);
  return (
    era.nodeTarget > 0 &&
    Boolean(getNextEra(era.id)) &&
    getLitNodes(save, era.id).length >= era.nodeTarget
  );
}
