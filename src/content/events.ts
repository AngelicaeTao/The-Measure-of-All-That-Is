import type { Resources } from '../game/types';

export type EventRequirement = {
  cards?: string[];
  nodes?: string[];
};

export type EventEffect = {
  resources?: Partial<Resources>;
  tickets?: number;
  shards?: number;
  blueprints?: number;
  chronicle: string;
};

export type EventOption = {
  id: string;
  label: string;
  detail: string;
  requires?: EventRequirement;
  effect: EventEffect;
  result: string;
};

export type HistoryEvent = {
  id: string;
  era: number;
  title: string;
  kicker: string;
  desc: string;
  requires?: EventRequirement;
  options: EventOption[];
};

export const HISTORY_EVENTS: HistoryEvent[] = [
  {
    id: 'ev_long_night',
    era: 1,
    title: '长夜',
    kicker: '食物与火',
    desc: '第一场雪比往年来得更早。火堆旁的粮食只够七天，族长把最后一块干肉放回皮囊，等所有人开口。',
    options: [
      {
        id: 'migrate',
        label: '举族迁徙',
        detail: '沿河向温暖的低地走，把熟悉的洞穴留在身后。',
        effect: {
          resources: { m: -120, k: 600 },
          chronicle: '他们在雪落下之前离开了洞穴，沿着河走向未知的低地。',
        },
        result: '队伍在河湾处停下。新的营地没有旧洞干燥，却听得见鱼群跃出水面的声音。',
      },
      {
        id: 'store',
        label: '掘窖储粮',
        detail: '在冻土上挖出地窖，把余粮与种子一起藏进去。',
        effect: {
          resources: { m: -200, i: 80 },
          chronicle: '第一座地窖被挖在火堆背后，粮食第一次被存到下一个季节。',
        },
        result: '地窖盖上的那晚，没有人睡得好。但第二天清晨，粮袋还在。',
      },
      {
        id: 'fire',
        label: '围火守冬',
        detail: '把火种分成三堆，整族围着火熬过最冷的日子。',
        requires: { nodes: ['n1_01'] },
        effect: {
          resources: { k: 400, i: 60 },
          tickets: 1,
          chronicle: '火塘边第一次坐满了人，故事从这一夜开始被反复讲起。',
        },
        result: '火没有灭。有人把这一夜称作“火塘边的冬天”。',
      },
    ],
  },
  {
    id: 'ev_stranger',
    era: 1,
    title: '陌生来客',
    kicker: '交换与语言',
    desc: '一个从未见过的部族在河对岸停下。他们带着不同的石器和气味，用手势比划着想要靠近。',
    options: [
      {
        id: 'exchange',
        label: '交换礼物',
        detail: '把多余的兽皮放在岸边，等对方也放下东西。',
        effect: {
          resources: { m: 150 },
          shards: 20,
          chronicle: '两族在河岸上第一次交换了不属于自己的东西。',
        },
        result: '对方留下了一串有孔的贝壳。没有人知道它原本用来做什么。',
      },
      {
        id: 'listen',
        label: '请他讲述远方',
        detail: '用刚学会的词语，问河的另一边是什么样子。',
        requires: { cards: ['hum_language'] },
        effect: {
          resources: { k: 300 },
          tickets: 1,
          chronicle: '远方的名字第一次被带进这个洞穴，语言让距离缩短了一半。',
        },
        result: '他画下一条比河更长的线，说尽头有会发光的石头。',
      },
      {
        id: 'distance',
        label: '保持距离',
        detail: '收起武器，也收起邀请，各自守住河岸。',
        effect: {
          resources: { m: 100 },
          chronicle: '河成为边界，两族人隔着水看了一整个冬天。',
        },
        result: '没有人越过河。春天来时，对岸的营地已经空了。',
      },
    ],
  },
  {
    id: 'ev_pottery',
    era: 1,
    title: '河岸的陶片',
    kicker: '火与土',
    desc: '河水退去后，岸边露出一片被烧硬的黏土。它不像石头，也不像兽骨，敲起来有空的回声。',
    requires: { cards: ['eng_stone'] },
    options: [
      {
        id: 'study',
        label: '研究烧制',
        detail: '把黏土捏成形状，放进火里，看它会不会变硬。',
        effect: {
          resources: { k: 500 },
          shards: 15,
          chronicle: '泥土在火里变成了另一种东西，人类第一次造出了自然的材料。',
        },
        result: '第一只歪斜的陶碗从火里取出来时，所有人都围了过来。',
      },
      {
        id: 'use',
        label: '用作容器',
        detail: '把凹下去的陶片带回去，盛水、装种子。',
        effect: {
          resources: { m: 250 },
          chronicle: '陶片被当作容器使用，储存第一次有了固定的形状。',
        },
        result: '水在陶片里留了一整天。有人开始想，能不能让它更大一点。',
      },
      {
        id: 'bury',
        label: '埋回原处',
        detail: '把它重新埋进河岸，只在旁边放一块刻了痕的骨头。',
        effect: {
          resources: { i: 60 },
          tickets: 1,
          chronicle: '陶片被埋回河岸，旁边留下一块刻痕骨，像给后来者的记号。',
        },
        result: '许多年后，另一双手在同一处河岸挖出了它，并看见了那道刻痕。',
      },
    ],
  },
  {
    id: 'ev_first_burial',
    era: 1,
    title: '第一次埋葬',
    kicker: '生死与仪式',
    desc: '族中最年长的采集者没有再醒来。人们围着她，第一次不知道该如何处理一具不再呼吸的身体。',
    requires: { cards: ['hum_burial'] },
    options: [
      {
        id: 'earth',
        label: '覆土为坟',
        detail: '挖一个坑，让她回到土里，上面堆起石堆。',
        effect: {
          resources: { i: 100 },
          chronicle: '第一座坟丘出现在营地边缘，死者有了一个被记住的位置。',
        },
        result: '石堆很矮，但没有人再从上面跨过去。',
      },
      {
        id: 'fire',
        label: '以火送别',
        detail: '用她生前守着的火，把她送回天空。',
        effect: {
          resources: { k: 400 },
          chronicle: '火光烧了一夜，骨灰被撒向她常去采药的山坡。',
        },
        result: '第二天，山坡上的草药长得比别处更密。人们没有解释这件事。',
      },
      {
        id: 'sing',
        label: '以歌送别',
        detail: '用骨笛吹一段她听过的调子，让所有人一起记住。',
        requires: { cards: ['hum_flute'] },
        effect: {
          resources: { i: 80 },
          tickets: 1,
          shards: 30,
          chronicle: '第一支送别的歌被吹响，旋律比名字活得更久。',
        },
        result: '歌停之后，最年轻的孩子又吹了一遍。没有人教他。',
      },
    ],
  },
];

export const EVENT_MAP = new Map(
  HISTORY_EVENTS.map((event) => [event.id, event]),
);

export function getEvent(id: string): HistoryEvent | undefined {
  return EVENT_MAP.get(id);
}

export function getEraEvents(eraId: number): HistoryEvent[] {
  return HISTORY_EVENTS.filter((event) => event.era === eraId);
}
