import { ERA1, getEraById, getNextEra } from '../content/eras';
import { CARD_MAP } from '../content/cards';
import { RELICS } from '../content/relics';
import { getAdoptedCardIds } from './economy';
import { getLitNodes } from './techTree';
import type { SaveV1 } from './types';

export type ObjectiveTarget = 'gacha' | 'civilization' | 'tech' | 'chronicle';

export type Objective = {
  id: string;
  era: number;
  title: string;
  desc: string;
  reward: number;
  target: ObjectiveTarget;
  isComplete: (save: SaveV1) => boolean;
};

function ownedEraCards(save: SaveV1, eraId: number): number {
  return Object.keys(save.cards).filter(
    (id) => CARD_MAP.get(id)?.era === eraId,
  ).length;
}

function adoptedEraCards(save: SaveV1, eraId: number): number {
  return Object.entries(save.cards).filter(
    ([id, owned]) => owned.adopted && CARD_MAP.get(id)?.era === eraId,
  ).length;
}

function investigatedEra(save: SaveV1, eraId: number): number {
  return RELICS.filter(
    (relic) => relic.era === eraId && (save.relicProgress[relic.id] ?? 0) > 0,
  ).length;
}

export const OBJECTIVES: Objective[] = [
  {
    id: 'era1_first_pull',
    era: 1,
    title: '完成首次抽卡',
    desc: '收录第一份文明档案',
    reward: 5,
    target: 'gacha',
    isComplete: (save) => save.pity.totalPulls >= 1,
  },
  {
    id: 'era1_adopt_two',
    era: 1,
    title: '采用 2 张新技术',
    desc: '让档案进入殿堂与场景',
    reward: 8,
    target: 'civilization',
    isComplete: (save) => getAdoptedCardIds(save).size >= 2,
  },
  {
    id: 'era1_first_light',
    era: 1,
    title: '点亮首个科技节点',
    desc: '让知识转化为文明的基石',
    reward: 10,
    target: 'tech',
    isComplete: (save) => getLitNodes(save, ERA1.id).length >= 1,
  },
  {
    id: 'era1_six_lights',
    era: 1,
    title: '点亮 6 个蒙昧节点',
    desc: '完成时代目标，开启青铜纪元',
    reward: 20,
    target: 'tech',
    isComplete: (save) => getLitNodes(save, ERA1.id).length >= ERA1.nodeTarget,
  },
  {
    id: 'era2_first_cards',
    era: 2,
    title: '收录 3 张青铜档案',
    desc: '让金属、文字与商路进入馆藏',
    reward: 12,
    target: 'gacha',
    isComplete: (save) => ownedEraCards(save, 2) >= 3,
  },
  {
    id: 'era2_adopt_four',
    era: 2,
    title: '采用 4 张青铜档案',
    desc: '把新的技术放入四院观测台',
    reward: 18,
    target: 'civilization',
    isComplete: (save) => adoptedEraCards(save, 2) >= 4,
  },
  {
    id: 'era2_relics',
    era: 2,
    title: '调查 3 处青铜遗物',
    desc: '在炉火、城门与神庙间寻找证据',
    reward: 15,
    target: 'chronicle',
    isComplete: (save) => investigatedEra(save, 2) >= 3,
  },
  {
    id: 'era2_six_lights',
    era: 2,
    title: '点亮 6 个青铜节点',
    desc: '完成青铜时代目标',
    reward: 30,
    target: 'tech',
    isComplete: (save) => getLitNodes(save, 2).length >= 6,
  },
  {
    id: 'era3_first_cards',
    era: 3,
    title: '收录 3 张铁器档案',
    desc: '让铁、字母与城邦进入馆藏',
    reward: 15,
    target: 'gacha',
    isComplete: (save) => ownedEraCards(save, 3) >= 3,
  },
  {
    id: 'era3_adopt_four',
    era: 3,
    title: '采用 4 张铁器档案',
    desc: '把新的知识放入四院观测台',
    reward: 22,
    target: 'civilization',
    isComplete: (save) => adoptedEraCards(save, 3) >= 4,
  },
  {
    id: 'era3_relics',
    era: 3,
    title: '调查 3 处铁器遗物',
    desc: '在铁渣、石刻与钱币间寻找证据',
    reward: 18,
    target: 'chronicle',
    isComplete: (save) => investigatedEra(save, 3) >= 3,
  },
  {
    id: 'era3_six_lights',
    era: 3,
    title: '点亮 6 个铁器节点',
    desc: '完成铁器时代目标，开启帝国纪元',
    reward: 40,
    target: 'tech',
    isComplete: (save) => getLitNodes(save, 3).length >= 6,
  },
  {
    id: 'era4_first_cards',
    era: 4,
    title: '收录 3 张帝国档案',
    desc: '让纸、丝路与帝国制度进入馆藏',
    reward: 18,
    target: 'gacha',
    isComplete: (save) => ownedEraCards(save, 4) >= 3,
  },
  {
    id: 'era4_adopt_four',
    era: 4,
    title: '采用 4 张帝国档案',
    desc: '把帝国的知识放入四院观测台',
    reward: 26,
    target: 'civilization',
    isComplete: (save) => adoptedEraCards(save, 4) >= 4,
  },
  {
    id: 'era4_relics',
    era: 4,
    title: '调查 3 处帝国遗物',
    desc: '在纸坊、关市与烽燧间寻找证据',
    reward: 22,
    target: 'chronicle',
    isComplete: (save) => investigatedEra(save, 4) >= 3,
  },
  {
    id: 'era4_six_lights',
    era: 4,
    title: '点亮 6 个帝国节点',
    desc: '完成帝国时代目标，为这部编年收束',
    reward: 50,
    target: 'tech',
    isComplete: (save) => getLitNodes(save, 4).length >= 6,
  },
];

export function getObjectives(eraId: number): Objective[] {
  return OBJECTIVES.filter((objective) => objective.era === eraId);
}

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

export function isFinalEraComplete(save: SaveV1): boolean {
  const era = getEraById(save.eraId);
  return (
    !getNextEra(era.id) &&
    era.nodeTarget > 0 &&
    getLitNodes(save, era.id).length >= era.nodeTarget
  );
}
