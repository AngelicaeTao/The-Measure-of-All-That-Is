import type { SceneProp } from '../game/types';

/**
 * 场景道具采用 1600×900 的统一画布与锚点坐标。
 * 多个来源卡可共用同一件道具；任一来源卡被采用，道具即出现。
 */
export const SCENE_PROPS: SceneProp[] = [
  {
    id: 'cavePainting',
    name: '洞穴壁画',
    layer: 'mid',
    x: 260,
    y: 395,
    scale: 1.15,
    sourceCards: ['hum_caveart'],
    upgradeByNode: 'n1_06',
    artId: 'cavePainting',
  },
  {
    id: 'moonStones',
    name: '月相与立石',
    layer: 'mid',
    x: 1320,
    y: 445,
    scale: 1,
    sourceCards: ['sci_moon', 'phi_seasons'],
    upgradeByNode: 'n1_02',
    artId: 'moonStones',
  },
  {
    id: 'crowdGoods',
    name: '人群与货物',
    layer: 'mid',
    x: 880,
    y: 575,
    scale: 1,
    sourceCards: ['hum_language'],
    upgradeByNode: 'n1_05',
    artId: 'crowdGoods',
  },
  {
    id: 'burialMound',
    name: '墓丘',
    layer: 'mid',
    x: 1000,
    y: 660,
    scale: 1,
    sourceCards: ['hum_burial'],
    upgradeByNode: 'n1_08',
    artId: 'burialMound',
  },
  {
    id: 'totemMask',
    name: '图腾柱与面具',
    layer: 'mid',
    x: 1180,
    y: 520,
    scale: 1.1,
    sourceCards: ['phi_animism', 'phi_shaman'],
    upgradeByNode: 'n1_07',
    artId: 'totemMask',
  },
  {
    id: 'altarDance',
    name: '祭坛与舞圈',
    layer: 'mid',
    x: 1300,
    y: 645,
    scale: 0.95,
    sourceCards: ['phi_ritual'],
    upgradeByNode: 'n1_10',
    artId: 'altarDance',
  },
  {
    id: 'canoe',
    name: '独木舟',
    layer: 'mid',
    x: 1120,
    y: 770,
    scale: 1,
    sourceCards: ['eng_canoe'],
    upgradeByNode: 'n1_04',
    artId: 'canoe',
  },
  {
    id: 'hides',
    name: '兽皮衣',
    layer: 'near',
    x: 470,
    y: 650,
    scale: 0.9,
    sourceCards: ['eng_needle'],
    artId: 'hides',
  },
  {
    id: 'fire',
    name: '篝火',
    layer: 'near',
    x: 720,
    y: 700,
    scale: 1.8,
    sourceCards: ['sci_fire'],
    upgradeByNode: 'n1_01',
    artId: 'fire',
  },
  {
    id: 'tallyBone',
    name: '刻痕骨',
    layer: 'near',
    x: 330,
    y: 710,
    scale: 0.8,
    sourceCards: ['sci_tally'],
    artId: 'tallyBone',
  },
  {
    id: 'stoneTools',
    name: '石斧与石堆',
    layer: 'near',
    x: 405,
    y: 775,
    scale: 0.9,
    sourceCards: ['eng_stone'],
    upgradeByNode: 'n1_03',
    artId: 'stoneTools',
  },
  {
    id: 'potsHerbs',
    name: '陶罐与草药',
    layer: 'near',
    x: 690,
    y: 780,
    scale: 0.9,
    sourceCards: ['sci_herb'],
    artId: 'potsHerbs',
  },
  {
    id: 'bowTrap',
    name: '弓与陷阱',
    layer: 'near',
    x: 820,
    y: 755,
    scale: 0.9,
    sourceCards: ['eng_bow'],
    artId: 'bowTrap',
  },
  {
    id: 'boneFlute',
    name: '骨笛',
    layer: 'near',
    x: 735,
    y: 845,
    scale: 0.7,
    sourceCards: ['hum_flute'],
    artId: 'boneFlute',
  },
];

export const SCENE_PROP_MAP = new Map(
  SCENE_PROPS.map((prop) => [prop.id, prop]),
);

export function isPropVisible(
  prop: SceneProp,
  adoptedCardIds: Set<string>,
): boolean {
  return prop.sourceCards.some((cardId) => adoptedCardIds.has(cardId));
}

export function getVisibleSceneProps(adoptedCardIds: Set<string>): SceneProp[] {
  return SCENE_PROPS.filter((prop) => isPropVisible(prop, adoptedCardIds));
}

export function getPropById(id: string): SceneProp | undefined {
  return SCENE_PROP_MAP.get(id);
}
