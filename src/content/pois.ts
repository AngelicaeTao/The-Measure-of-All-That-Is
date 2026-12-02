import type { Resources } from '../game/types';

export type PoiDefinition = {
  propId: string;
  title: string;
  era: number;
  observe: string;
  investigate: {
    cost: number;
    shards: number;
    text: string;
  };
  interpret: {
    text: string;
    chronicle: string;
    nodeId?: string;
    reward?: Partial<Resources>;
    tickets?: number;
    shards?: number;
  };
};

export const POI_DEFINITIONS: PoiDefinition[] = [
  {
    propId: 'fire',
    title: '篝火',
    era: 1,
    observe: '火堆边缘的石头上留着反复被烟熏黑的痕迹，灰烬里埋着几块烧裂的骨头。',
    investigate: {
      cost: 120,
      shards: 5,
      text: '拨开灰烬，下面是一层层压实的地面。火在这里烧过很多次，每次都有人守着。',
    },
    interpret: {
      nodeId: 'n1_01',
      text: '火塘不是一堆火，而是一个位置。守夜、添柴、分食，都绕着它发生。',
      chronicle: '火塘成为营地的中心，夜晚第一次有了固定的座位。',
      reward: { k: 200, i: 20 },
    },
  },
  {
    propId: 'cavePainting',
    title: '洞穴壁画',
    era: 1,
    observe: '赭红的兽形被画在岩壁深处，离洞口很远，光几乎照不到。',
    investigate: {
      cost: 180,
      shards: 8,
      text: '颜料渗进石缝，有些线条被后来的手重新描过。这里被反复回来过。',
    },
    interpret: {
      nodeId: 'n1_06',
      text: '画中的猎人没有脸，兽却有眼睛。被记住的不是某个人，而是人与兽的关系。',
      chronicle: '岩壁上的兽形被反复描摹，图像开始替记忆说话。',
      reward: { i: 40 },
      tickets: 1,
    },
  },
  {
    propId: 'moonStones',
    title: '月相与立石',
    era: 1,
    observe: '几块立石围出一个不完整的圆，其中一块的阴影正好落在刻痕上。',
    investigate: {
      cost: 200,
      shards: 8,
      text: '石面的刻痕有深有浅，像是被数过很多遍。月亮的位置被留在了石头上。',
    },
    interpret: {
      nodeId: 'n1_02',
      text: '立石不是为了住人，而是为了看天。时间第一次被放到地面上。',
      chronicle: '月相与立石对应起来，最早的历法在石缝间成形。',
      reward: { k: 300 },
    },
  },
  {
    propId: 'crowdGoods',
    title: '人群与货物',
    era: 1,
    observe: '一群人围成半圆，脚边堆着兽皮、石片和几串贝壳。',
    investigate: {
      cost: 160,
      shards: 6,
      text: '地上的货物并不都属于这里。有些石料的颜色，附近的山里找不到。',
    },
    interpret: {
      nodeId: 'n1_05',
      text: '语言让交换不再只靠手势。货物、名字和承诺第一次能同时被带过河。',
      chronicle: '交换从一次偶遇变成约定，语言把陌生人变成了下一次的来客。',
      reward: { m: 250, i: 30 },
    },
  },
  {
    propId: 'burialMound',
    title: '墓丘',
    era: 1,
    observe: '低矮的土丘上压着石块，旁边放着一只缺口的陶碗。',
    investigate: {
      cost: 220,
      shards: 10,
      text: '土层被小心地翻开又盖回，死者身边放着生前用过的东西。',
    },
    interpret: {
      nodeId: 'n1_08',
      text: '埋葬不是处理身体，而是安排关系。活着的人第一次为看不见的世界留出位置。',
      chronicle: '第一座墓丘出现在营地边缘，死者有了被记住的位置。',
      reward: { i: 80 },
      tickets: 1,
    },
  },
  {
    propId: 'totemMask',
    title: '图腾柱与面具',
    era: 1,
    observe: '木柱上刻着层层叠叠的眼睛，面具挂在最低处，朝向营地入口。',
    investigate: {
      cost: 240,
      shards: 10,
      text: '木头上有刀痕，也有被烟熏黑的边。它被使用过，不只是被观看。',
    },
    interpret: {
      nodeId: 'n1_07',
      text: '面具遮住脸，是为了让另一些东西被看见。世界从此不只有活人和死者。',
      chronicle: '万物有灵的观念落在木柱和面具上，世界开始被当作一个整体来解释。',
      reward: { i: 60, k: 200 },
    },
  },
  {
    propId: 'altarDance',
    title: '祭坛与舞圈',
    era: 1,
    observe: '地面被踩出一圈浅坑，中央的石头上有暗红色的痕迹。',
    investigate: {
      cost: 260,
      shards: 12,
      text: '脚印围成闭合的环，没有谁站在最前面。仪式需要所有人一起完成。',
    },
    interpret: {
      nodeId: 'n1_10',
      text: '器物在这里不再只是工具。它们被举起、被传递，成为共同相信的东西。',
      chronicle: '工具被赋予仪式意义，技术开始承担社会与信仰的功能。',
      reward: { i: 90 },
      tickets: 1,
    },
  },
  {
    propId: 'canoe',
    title: '独木舟',
    era: 1,
    observe: '一段被火烧空的树干停在浅滩上，船头朝着下游。',
    investigate: {
      cost: 180,
      shards: 8,
      text: '船身内侧有修补的痕迹，说明它去过回不来的地方。',
    },
    interpret: {
      nodeId: 'n1_04',
      text: '河流从障碍变成了道路。能移动的不只是人，还有工具、故事和种子。',
      chronicle: '独木舟把河流变成道路，迁徙第一次有了方向。',
      reward: { m: 300 },
    },
  },
  {
    propId: 'hides',
    title: '兽皮衣',
    era: 1,
    observe: '几张兽皮被撑开晾着，缝线细密，针脚朝着同一个方向。',
    investigate: {
      cost: 140,
      shards: 6,
      text: '皮子内侧被反复揉软，边缘留着骨针留下的均匀小孔。',
    },
    interpret: {
      text: '缝纫把零散的材料接成整体。人类第一次为自己造出第二层皮肤。',
      chronicle: '骨针与兽皮把寒冷挡在身体之外，迁徙的范围被重新划定。',
      reward: { m: 200 },
    },
  },
  {
    propId: 'tallyBone',
    title: '刻痕骨',
    era: 1,
    observe: '一块长骨上刻着几组深浅不一的短线，边缘被磨得发亮。',
    investigate: {
      cost: 150,
      shards: 6,
      text: '刻痕不是随意划下的。它们成组出现，中间留下停顿。',
    },
    interpret: {
      text: '刻痕把“多少”从记忆里拿出来，放在可以反复查看的地方。',
      chronicle: '刻痕骨被保存下来，数量第一次拥有了身体之外的位置。',
      reward: { k: 250 },
    },
  },
  {
    propId: 'stoneTools',
    title: '石斧与石堆',
    era: 1,
    observe: '石堆旁散落着打制到一半的石片，锋利的一面朝向不同方向。',
    investigate: {
      cost: 130,
      shards: 6,
      text: '石片有固定的打法，失败的碎片被堆在另一边。这里像是一个工作台。',
    },
    interpret: {
      nodeId: 'n1_03',
      text: '工具不再靠碰运气拣到。它被计划、被复制，也被教给下一个人。',
      chronicle: '石器工艺稳定下来，经验第一次可以被复制。',
      reward: { m: 260 },
    },
  },
  {
    propId: 'potsHerbs',
    title: '陶罐与草药',
    era: 1,
    observe: '陶罐里混着几种晒干的草叶，气味辛辣，罐口用皮绳扎紧。',
    investigate: {
      cost: 170,
      shards: 8,
      text: '有些草叶被单独分开，旁边放着磨过的石片。它们不是食物。',
    },
    interpret: {
      text: '草药知识来自危险的试错。每一次采药，都是一次以身体为代价的验证。',
      chronicle: '草药被分门别类地保存，治疗第一次有了可重复的经验。',
      reward: { k: 200, i: 30 },
    },
  },
  {
    propId: 'bowTrap',
    title: '弓与陷阱',
    era: 1,
    observe: '弓弦松着，旁边是一排削尖的木桩和几段打结的皮绳。',
    investigate: {
      cost: 190,
      shards: 8,
      text: '木桩的间距经过计算，绳结的位置刚好能让猎物挣不开。',
    },
    interpret: {
      text: '狩猎不再只靠追赶。人类开始把力量储存进工具，让工具替自己等待。',
      chronicle: '弓与陷阱把等待变成技术，狩猎第一次有了提前安排。',
      reward: { m: 320 },
    },
  },
  {
    propId: 'boneFlute',
    title: '骨笛',
    era: 1,
    observe: '一截中空的鸟骨上有五个小孔，孔缘被手指磨得光滑。',
    investigate: {
      cost: 210,
      shards: 10,
      text: '孔的位置并不等距，吹出来的音却彼此和谐。有人反复试过。',
    },
    interpret: {
      text: '骨笛不是为了传达信息，而是为了让一群人同时安静下来。',
      chronicle: '第一支骨笛被吹响，声音第一次被用来组织共同的情绪。',
      reward: { i: 70 },
      tickets: 1,
    },
  },
];

export const POI_MAP = new Map(
  POI_DEFINITIONS.map((definition) => [definition.propId, definition]),
);

export function getPoiDefinition(propId: string): PoiDefinition | undefined {
  return POI_MAP.get(propId);
}
