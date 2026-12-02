import type { Resources } from '../game/types';

export type NotableRequirement = {
  cards?: string[];
  nodes?: string[];
};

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
  unlock: {
    cards?: string[];
    nodes?: string[];
    minScore?: number;
  };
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
    intro:
      '雨夜里，一个浑身湿透的人坐到篝火旁。他说自己守了三天的火，别人叫他燧。',
    unlock: {
      nodes: ['n1_01'],
      minScore: 15,
    },
    cardId: 'fig_sui',
    beats: [
      {
        title: '第一幕 · 雨夜',
        prompt: '火苗被雨水压得很低。燧把最后一把干柴抱在怀里，看着你。',
        options: [
          {
            id: 'add_fuel',
            label: '整夜添柴',
            detail: '什么都不做，只把火守住。',
            resources: { i: 30 },
            flag: 'keeper',
            result: '你们都没有睡。天亮时，火还在，燧的手被烟熏得发黑。',
          },
          {
            id: 'share_fire',
            label: '分火给邻族',
            detail: '把火种分出一半，送到河对岸。',
            tickets: 1,
            flag: 'giver',
            result: '河对岸亮起一小团光。燧看了很久，说这比多守一夜更值。',
          },
          {
            id: 'borrow_lightning',
            label: '借雷火重燃',
            detail: '用湿柴和雷击木重新引火，赌一次。',
            resources: { m: -150, k: 400 },
            flag: 'tamer',
            result: '火从湿柴里重新窜起来。燧第一次没有伸手去护它，而是往后退了一步。',
          },
        ],
      },
      {
        title: '第二幕 · 来客',
        prompt: '邻族的人站在营地外，手里捧着兽皮和盐。他们只想要一点火种。',
        options: [
          {
            id: 'give',
            label: '无偿给予',
            detail: '火种不是粮食，分出去不会变少。',
            resources: { i: 60 },
            flag: 'generous',
            result: '来人跪下碰了碰地面。燧把火递过去时，没有收下任何东西。',
          },
          {
            id: 'trade',
            label: '以兽皮交换',
            detail: '火种可以给，但要有来有往。',
            resources: { m: 300 },
            flag: 'trader',
            result: '兽皮堆在火边，燧把它们分给了夜里最冷的人。',
          },
          {
            id: 'wall',
            label: '拒绝并筑墙',
            detail: '守住火，也守住营地。',
            resources: { m: 150 },
            flag: 'wall',
            result: '石墙在第二天垒起。火更安全了，河对岸的光却再也没有亮过。',
          },
        ],
      },
      {
        title: '第三幕 · 火是什么',
        prompt: '燧把一根烧黑的树枝递给你。他问：我们守着的，到底是什么？',
        options: [
          {
            id: 'tool',
            label: '火是工具',
            detail: '能取暖、能煮食、能驱赶野兽。',
            resources: { k: 600 },
            endingId: 'flame_knowledge',
            result: '燧点点头：那就把它教给更多人，让谁都能点着自己的火。',
          },
          {
            id: 'god',
            label: '火是神灵',
            detail: '它来过，也会走；要敬畏，也要守夜。',
            resources: { i: 80 },
            endingId: 'flame_offline',
            result: '燧把火种放进石龛。从那以后，营地每天都有人轮流守夜。',
          },
          {
            id: 'pact',
            label: '火是契约',
            detail: '谁守火，谁就有资格分火。',
            tickets: 2,
            endingId: 'flame_ticket',
            result: '燧在火边立下第一条规矩。火塘从此不只是火塘，也是议事的地方。',
          },
        ],
      },
    ],
    endings: [
      {
        id: 'flame_knowledge',
        title: '驭火者',
        line: '火被交到更多人手里，知识开始离开一个人的守夜。',
        trait: 'trait_flame_knowledge',
        traitName: '知识产出 +4%',
      },
      {
        id: 'flame_offline',
        title: '守夜人',
        line: '火被守在石龛里，夜晚第一次有了可以依靠的秩序。',
        trait: 'trait_flame_offline',
        traitName: '离线收益效率 +5%',
      },
      {
        id: 'flame_ticket',
        title: '传火者',
        line: '火成为契约，分享火种的人也被写进了规矩。',
        trait: 'trait_flame_ticket',
        traitName: '时代抉择额外 +1 求知券',
      },
    ],
  },
  {
    id: 'notable_lan',
    name: '岚',
    epithet: '画壁者',
    era: 1,
    intro:
      '岩壁深处有光。一个手指沾满赭石的人蹲在那里，她说自己叫岚，正在决定该画什么。',
    unlock: {
      cards: ['hum_caveart'],
      minScore: 18,
    },
    cardId: 'fig_lan',
    beats: [
      {
        title: '第一幕 · 画什么',
        prompt: '岚把赭石磨进兽脂里，问你：第一次画，应该先画什么？',
        options: [
          {
            id: 'animals',
            label: '画猎物',
            detail: '把最重要的食物留在墙上。',
            resources: { i: 30 },
            result: '一头野牛在岩壁上低下头。岚说，看见它的人会想起饱腹的感觉。',
          },
          {
            id: 'hunters',
            label: '画猎人',
            detail: '把人画进去，让后来者知道是谁带回猎物。',
            resources: { k: 300 },
            result: '猎人的脸没有画完。岚说，脸会变，动作不会。',
          },
          {
            id: 'hands',
            label: '画手印',
            detail: '只留下手，不留下名字。',
            shards: 20,
            result: '一排手印按在岩壁上，大小不一。最小的那只，来自一个孩子。',
          },
        ],
      },
      {
        title: '第二幕 · 画给谁',
        prompt: '洞外的风把火吹得摇晃。岚问：这些画，是画给谁看的？',
        options: [
          {
            id: 'tribe',
            label: '画给族人',
            detail: '让下一次狩猎前，大家能一起看。',
            resources: { i: 40 },
            result: '族人围着岩壁站成一圈。没有人说话，但第二天出发时，队形变了。',
          },
          {
            id: 'spirits',
            label: '画给神灵',
            detail: '让看不见的东西也有一个可以停下的位置。',
            resources: { i: 30, k: 200 },
            result: '岚在兽形旁画下几个看不懂的符号。她说，那是给看不见的观众的。',
          },
          {
            id: 'later',
            label: '画给后来者',
            detail: '让很久以后的人知道，我们曾经在这里。',
            tickets: 1,
            result: '岚把最后一笔刻得很深。她说，雨会把它冲淡，但不会全冲掉。',
          },
        ],
      },
      {
        title: '第三幕 · 雨冲掉之后',
        prompt: '一场雨渗进岩壁，颜料开始脱落。岚站在画前，手里握着新的赭石。',
        options: [
          {
            id: 'repaint',
            label: '重画一遍',
            detail: '把记忆重新描一遍，哪怕还会掉。',
            resources: { k: 400 },
            endingId: 'wall_memory',
            result: '岚画得比第一次更慢。她说，重画不是重复，是确认。',
          },
          {
            id: 'carve',
            label: '刻深一点',
            detail: '让线条进入石头，不再只停在表面。',
            resources: { m: 300 },
            endingId: 'wall_craft',
            result: '石屑落了一地。线条变得笨拙，却再也不会被雨带走。',
          },
          {
            id: 'new_wall',
            label: '换一面岩壁',
            detail: '把旧画留在原处，去更深的地方重新开始。',
            resources: { i: 60 },
            shards: 20,
            endingId: 'wall_wander',
            result: '岚把旧画留给了雨。她说，能被找到的画，不一定都要被保存。',
          },
        ],
      },
    ],
    endings: [
      {
        id: 'wall_memory',
        title: '记壁者',
        line: '图像替记忆说话，被画下的东西开始比亲历者活得更久。',
        trait: 'trait_wall_humanities',
        traitName: '人文馆产出 +5%',
      },
      {
        id: 'wall_craft',
        title: '刻壁者',
        line: '线条进入石头，记录从一次性的动作变成了可继承的技术。',
        trait: 'trait_wall_humanities',
        traitName: '人文馆产出 +5%',
      },
      {
        id: 'wall_wander',
        title: '远行者',
        line: '旧画留在原处，新的岩壁在更深处等待。',
        trait: 'trait_wall_humanities',
        traitName: '人文馆产出 +5%',
      },
    ],
  },
  {
    id: 'notable_shao',
    name: '韶',
    epithet: '鸣骨者',
    era: 1,
    intro:
      '有人在营地边缘吹一截鸟骨。声音不大，却让争吵中的人慢慢停了下来。她说自己叫韶。',
    unlock: {
      cards: ['hum_flute'],
      nodes: ['n1_05'],
      minScore: 20,
    },
    cardId: 'fig_shao',
    beats: [
      {
        title: '第一幕 · 为何而吹',
        prompt: '韶把骨笛递给你，问：你觉得声音是用来做什么的？',
        options: [
          {
            id: 'gather',
            label: '召集众人',
            detail: '让散在四处的人听见同一个方向。',
            resources: { i: 30 },
            result: '骨笛响了三声，营地里的人陆续抬头。那是第一次不靠喊叫的集合。',
          },
          {
            id: 'mourn',
            label: '安放死者',
            detail: '让告别有一个共同的节拍。',
            resources: { i: 50 },
            result: '韶吹得很慢。没有人哭出声，但所有人的呼吸慢慢变成同一个节奏。',
          },
          {
            id: 'self',
            label: '只为自己',
            detail: '声音也可以只是一个人待着的方式。',
            resources: { k: 300 },
            result: '韶一个人坐在石头上吹了很久。她说，独自听的声音和众人听的不一样。',
          },
        ],
      },
      {
        title: '第二幕 · 吹给谁听',
        prompt: '夜里，营地的火已经低了。韶问：如果只能再吹一次，你希望谁听见？',
        options: [
          {
            id: 'living',
            label: '生者',
            detail: '让明天还要继续的人睡得好一点。',
            resources: { i: 40 },
            result: '笛声停下后，有人睡着了，有人第一次开口讲起白天没讲完的事。',
          },
          {
            id: 'dead',
            label: '死者',
            detail: '让离开的人知道，名字还被记得。',
            resources: { i: 60 },
            result: '韶吹完最后一个音，把骨笛放在空着的座位上，停了很久。',
          },
          {
            id: 'mountains',
            label: '山川',
            detail: '让声音去更远的地方，不问有没有人听见。',
            resources: { k: 300 },
            result: '声音越过河面，撞在远处的山壁上又回来。韶说，山也在回话。',
          },
        ],
      },
      {
        title: '第三幕 · 是否传授',
        prompt: '最年轻的孩子一直坐在旁边，学着按孔。韶看着你，等你决定。',
        options: [
          {
            id: 'teach',
            label: '教给所有人',
            detail: '让每个人都能吹出自己的调子。',
            resources: { i: 60 },
            endingId: 'flute_chorus',
            result: '第二天清晨，营地里响起了好几支不同的旋律。它们并不整齐，却彼此听得见。',
          },
          {
            id: 'keep',
            label: '只传给一人',
            detail: '让声音保持稀有，也保持完整。',
            shards: 40,
            endingId: 'flute_solo',
            result: '韶选了一个孩子，把骨笛交给他。她说，一支曲子只能有一个主人。',
          },
          {
            id: 'notation',
            label: '记下孔位',
            detail: '把指法刻在骨头上，让声音不再依赖某个人。',
            tickets: 1,
            resources: { k: 300 },
            endingId: 'flute_archive',
            result: '韶在骨片边缘刻下五个孔的位置。她说，这样即使没人记得我，曲子也会留下来。',
          },
        ],
      },
    ],
    endings: [
      {
        id: 'flute_chorus',
        title: '传歌者',
        line: '声音被分给所有人，协同不再依赖某一位演奏者。',
        trait: 'trait_flute_synergy',
        traitName: '协同加成 ×1.5 → ×1.6',
      },
      {
        id: 'flute_solo',
        title: '独奏者',
        line: '旋律被完整地交给一个人，孤独也成为一种传承方式。',
        trait: 'trait_flute_synergy',
        traitName: '协同加成 ×1.5 → ×1.6',
      },
      {
        id: 'flute_archive',
        title: '记谱者',
        line: '指法被刻进骨头，声音第一次拥有了可以复制的形状。',
        trait: 'trait_flute_synergy',
        traitName: '协同加成 ×1.5 → ×1.6',
      },
    ],
  },
];

export const NOTABLE_MAP = new Map(
  NOTABLES.map((notable) => [notable.id, notable]),
);

export function getNotable(id: string): Notable | undefined {
  return NOTABLE_MAP.get(id);
}
