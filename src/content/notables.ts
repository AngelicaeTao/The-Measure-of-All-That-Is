import type { Resources } from '../game/types';

export type NotableRequirement = { cards?: string[]; nodes?: string[] };

export type NotableOption = {
  id: string;
  label: string;
  detail: string;
  requires?: NotableRequirement;
  resources?: Partial<Resources>;
  tickets?: number;
  shards?: number;
  result: string;
  flag?: string;
  endingId?: string;
};

export type NotableBeat = {
  title: string;
  prompt: string;
  options: NotableOption[];
};

export type NotableEnding = {
  id: string;
  title: string;
  line: string;
  trait: string;
  traitName: string;
};

export type Notable = {
  id: string;
  name: string;
  epithet: string;
  era: number;
  intro: string;
  unlock: { cards?: string[]; nodes?: string[]; minScore?: number };
  beats: NotableBeat[];
  endings: NotableEnding[];
  cardId: string;
};

export const NOTABLES: Notable[] = [
  {
    id: 'notable_sui',
    name: '燧',
    epithet: '守夜者',
    era: 1,
    intro: '雨夜里，一个浑身湿透的人坐到篝火旁。他说自己守了三天的火，别人叫他燧。',
    unlock: { nodes: ['n1_01'], minScore: 15 },
    cardId: 'fig_sui',
    beats: [
      {
        title: '第一幕 · 雨夜',
        prompt: '火苗被雨水压得很低。燧把最后一把干柴抱在怀里，看着你。',
        options: [
          { id: 'add_fuel', label: '整夜添柴', detail: '什么都不做，只把火守住。', resources: { i: 30 }, flag: 'keeper', result: '你们都没有睡。天亮时，火还在，燧的手被烟熏得发黑。' },
          { id: 'share_fire', label: '分火给邻族', detail: '把火种分出一半，送到河对岸。', tickets: 1, flag: 'giver', result: '河对岸亮起一小团光。燧看了很久，说这比多守一夜更值。' },
        ],
      },
      {
        title: '第二幕 · 来客',
        prompt: '邻族的人站在营地外，手里捧着兽皮和盐。他们只想要一点火种。',
        options: [
          { id: 'give', label: '无偿给予', detail: '火种不是粮食，分出去不会变少。', resources: { i: 60 }, flag: 'generous', result: '来人跪下碰了碰地面。燧把火递过去时，没有收下任何东西。' },
          { id: 'trade', label: '以兽皮交换', detail: '火种可以给，但要有来有往。', resources: { m: 300 }, flag: 'trader', result: '兽皮堆在火边，燧把它们分给了夜里最冷的人。' },
        ],
      },
      {
        title: '第三幕 · 火是什么',
        prompt: '燧把一根烧黑的树枝递给你。他问：我们守着的，到底是什么？',
        options: [
          { id: 'tool', label: '火是工具', detail: '能取暖、能煮食、能驱赶野兽。', resources: { k: 600 }, endingId: 'flame_knowledge', result: '燧点点头：那就把它教给更多人，让谁都能点着自己的火。' },
          { id: 'god', label: '火是神灵', detail: '它来过，也会走；要敬畏，也要守夜。', resources: { i: 80 }, endingId: 'flame_offline', result: '燧把火种放进石龛。从那以后，营地每天都有人轮流守夜。' },
          { id: 'pact', label: '火是契约', detail: '谁守火，谁就有资格分火。', tickets: 2, endingId: 'flame_ticket', result: '燧在火边立下第一条规矩。火塘从此不只是火塘，也是议事的地方。' },
        ],
      },
    ],
    endings: [
      { id: 'flame_knowledge', title: '驭火者', line: '火被交到更多人手里，知识开始离开一个人的守夜。', trait: 'trait_flame_knowledge', traitName: '知识产出 +4%' },
      { id: 'flame_offline', title: '守夜人', line: '火被守在石龛里，夜晚第一次有了可以依靠的秩序。', trait: 'trait_flame_offline', traitName: '离线收益 +5%' },
      { id: 'flame_ticket', title: '传火者', line: '火成为契约，分享火种的人也被写进了规矩。', trait: 'trait_flame_ticket', traitName: '时代抉择额外 +1 求知券' },
    ],
  },
  {
    id: 'notable_lan',
    name: '岚',
    epithet: '画壁者',
    era: 1,
    intro: '岩壁深处有光。一个手指沾满赭石的人蹲在那里，她说自己叫岚，正在决定该画什么。',
    unlock: { cards: ['hum_caveart'], minScore: 18 },
    cardId: 'fig_lan',
    beats: [
      {
        title: '第一幕 · 画什么',
        prompt: '岚把赭石磨进兽脂里，问你：第一次画，应该先画什么？',
        options: [
          { id: 'animals', label: '画猎物', detail: '把最重要的食物留在墙上。', resources: { i: 30 }, result: '一头野牛在岩壁上低下头。岚说，看见它的人会想起饱腹的感觉。' },
          { id: 'hands', label: '画手印', detail: '只留下手，不留下名字。', shards: 20, result: '一排手印按在岩壁上，大小不一。最小的那只，来自一个孩子。' },
        ],
      },
      {
        title: '第二幕 · 画给谁',
        prompt: '洞外的风把火吹得摇晃。岚问：这些画，是画给谁看的？',
        options: [
          { id: 'tribe', label: '画给族人', detail: '让下一次狩猎前，大家能一起看。', resources: { i: 40 }, endingId: 'wall_memory', result: '族人围着岩壁站成一圈。没有人说话，但第二天出发时，队形变了。' },
          { id: 'later', label: '画给后来者', detail: '让很久以后的人知道，我们曾经在这里。', tickets: 1, endingId: 'wall_wander', result: '岚把最后一笔刻得很深。她说，雨会把它冲淡，但不会全冲掉。' },
        ],
      },
    ],
    endings: [
      { id: 'wall_memory', title: '记壁者', line: '图像替记忆说话，被画下的东西开始比亲历者活得更久。', trait: 'trait_wall_humanities', traitName: '人文馆产出 +5%' },
      { id: 'wall_wander', title: '远行者', line: '旧画留在原处，新的岩壁在更深处等待。', trait: 'trait_wall_humanities', traitName: '人文馆产出 +5%' },
    ],
  },
];

export const NOTABLE_MAP = new Map(NOTABLES.map((item) => [item.id, item]));
export const getNotable = (id: string) => NOTABLE_MAP.get(id);
