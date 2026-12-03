import type { Resources, SaveV1 } from '../game/types';

export type RelicReward = {
  tickets?: number;
  shards?: number;
  resources?: Partial<Resources>;
};

export type RelicStage = {
  title: string;
  text: string;
  reward: RelicReward;
};

export type Relic = {
  id: string;
  era: number;
  name: string;
  summary: string;
  propId: string;
  stages: RelicStage[];
};

export const RELICS: Relic[] = [
  {
    id: 'relic_hearth',
    era: 1,
    name: '火塘余烬',
    summary: '营地中央的灰烬层里，藏着被反复点燃的证据。',
    propId: 'fire',
    stages: [
      {
        title: '拨开灰烬',
        text: '灰层分作数道，中间夹着烧裂的碎石。有人在这里反复生火，而不是偶然路过。',
        reward: { shards: 20, tickets: 2 },
      },
      {
        title: '辨认燃料',
        text: '炭块多取自耐烧的硬木，边缘留有刮削痕迹。取火已经是一门需要准备的手艺。',
        reward: { shards: 35, resources: { k: 40 } },
      },
      {
        title: '读取火塘',
        text: '火塘四周的碎石被磨得光滑，那是长期围坐留下的。火不只是工具，也是人群的中心。',
        reward: { tickets: 5, shards: 60 },
      },
    ],
  },
  {
    id: 'relic_river',
    era: 1,
    name: '河岸独木舟',
    summary: '浅滩淤泥里露出一截被火烧空的树干。',
    propId: 'canoe',
    stages: [
      {
        title: '清理淤泥',
        text: '树干内部被火与石斧一点点掏空，船身窄而长，适合在静水中穿行。',
        reward: { shards: 20, tickets: 2 },
      },
      {
        title: '检查船桨',
        text: '旁边散落着两片修整过的木桨。河流在这里第一次成为可以往返的道路。',
        reward: { shards: 35, resources: { m: 30 } },
      },
      {
        title: '追溯航线',
        text: '船底的砂砾来自上游很远的地方。人和货物，早已沿着水路交换。',
        reward: { tickets: 5, shards: 60 },
      },
    ],
  },
  {
    id: 'relic_stars',
    era: 1,
    name: '立石星图',
    summary: '荒原上的立石排列成一个不完整的圆弧。',
    propId: 'moonStones',
    stages: [
      {
        title: '记录方位',
        text: '石块的间距并不均匀，却在几个特定方向留出缺口。那不是随意堆放的。',
        reward: { shards: 20, tickets: 2 },
      },
      {
        title: '核对月相',
        text: '缺口对应的方向，与月亮升起最北、最南的位置吻合。天空被搬到了地上。',
        reward: { shards: 35, resources: { k: 50 } },
      },
      {
        title: '推演历法',
        text: '若在缺口处观测，可以标出一年中最长与最短的白天。时间开始有了刻度。',
        reward: { tickets: 5, shards: 60 },
      },
    ],
  },
  {
    id: 'relic_forge',
    era: 2,
    name: '炉壁铜渣',
    summary: '作坊地面结着一层发绿的硬壳。',
    propId: 'furnace',
    stages: [
      {
        title: '刮取铜渣',
        text: '渣层厚薄不均，说明炉温曾被反复调整。这不是一次性的试验。',
        reward: { shards: 30, tickets: 3 },
      },
      {
        title: '称量配比',
        text: '残留物中铜与锡的比例接近稳定值。配方被记住了，也被保密了。',
        reward: { shards: 50, resources: { m: 80 } },
      },
      {
        title: '复原炉温',
        text: '炉壁的烧结颜色显示，工匠已经能通过风箱控制温度。火第一次被精确使用。',
        reward: { tickets: 6, shards: 90 },
      },
    ],
  },
  {
    id: 'relic_city',
    era: 2,
    name: '城门基石',
    summary: '半埋的巨石上，刻着磨损的计量符号。',
    propId: 'gate',
    stages: [
      {
        title: '清理基座',
        text: '基石下方压着一层夯土，墙体曾被多次加高。这座城市害怕过什么。',
        reward: { shards: 30, tickets: 3 },
      },
      {
        title: '辨认符号',
        text: '石面刻着容量与重量的标记。进出城门的不只是人，还有被计量的货物。',
        reward: { shards: 50, resources: { i: 40 } },
      },
      {
        title: '重读城门',
        text: '门道两侧有对称的凹槽，曾经安装过厚重的木门。秩序从一道门槛开始。',
        reward: { tickets: 6, shards: 90 },
      },
    ],
  },
  {
    id: 'relic_temple',
    era: 2,
    name: '神庙泥板',
    summary: '祭坛旁的泥板被火烤得发硬，字迹仍清晰。',
    propId: 'tablet',
    stages: [
      {
        title: '拂去浮土',
        text: '泥板上是一列列数字与名词，重复出现同一个词：交付。',
        reward: { shards: 30, tickets: 3 },
      },
      {
        title: '释读账目',
        text: '粮食、油、羊毛按固定份额登记。神庙同时是仓库、法庭与时间的保管者。',
        reward: { shards: 50, resources: { k: 120 } },
      },
      {
        title: '抄录条文',
        text: '最后几行写着违约的后果。文字一旦落地，承诺就不再能随口收回。',
        reward: { tickets: 6, shards: 90 },
      },
    ],
  },
  {
    id: 'relic_iron',
    era: 3,
    name: '铁渣与风箱',
    summary: '炉膛边堆着层层铁渣，风箱的皮囊已经干裂。',
    propId: 'ironForge',
    stages: [
      {
        title: '清理炉渣',
        text: '渣层里夹着未完全还原的矿石，厚薄不均。这里的人已经学会反复加热、折叠与锻打。',
        reward: { shards: 45, tickets: 4 },
      },
      {
        title: '复原风箱',
        text: '风箱的接口被磨得发亮，说明它曾被长时间反复推拉。稳定的高温，是铁取代青铜的前提。',
        reward: { shards: 70, resources: { m: 160 } },
      },
      {
        title: '辨认刃口',
        text: '一枚残刃的边缘经过淬火，硬度明显高于刃身。热与冷的顺序，被写进了金属里。',
        reward: { tickets: 8, shards: 120 },
      },
    ],
  },
  {
    id: 'relic_letters',
    era: 3,
    name: '字母石刻',
    summary: '断墙下压着一块刻着少量符号的石板。',
    propId: 'alphabetStone',
    stages: [
      {
        title: '拓下符号',
        text: '符号不到三十个，反复组合成不同的词。与成百上千的楔形符号相比，这套系统轻得惊人。',
        reward: { shards: 45, tickets: 4 },
      },
      {
        title: '对照读音',
        text: '同一符号在相邻城邦的铭文里对应相近的辅音。书写随着商路移动，也随着商路变形。',
        reward: { shards: 70, resources: { i: 90 } },
      },
      {
        title: '追溯使用者',
        text: '石板边缘留有练习刻写的重复痕迹。写字的人未必是祭司，可能只是一个学徒或账房。',
        reward: { tickets: 8, shards: 120 },
      },
    ],
  },
  {
    id: 'relic_coin',
    era: 3,
    name: '市集钱币',
    summary: '市集地面的缝隙里，卡着一枚磨损严重的金属圆片。',
    propId: 'coinMarket',
    stages: [
      {
        title: '清理钱币',
        text: '圆片一面压着图案，一面有浅浅的刻痕。边缘被剪过，有人试图从重量里再抠出一点价值。',
        reward: { shards: 45, tickets: 4 },
      },
      {
        title: '称量重量',
        text: '它与城里其他钱币的重量接近，但不完全相同。标准化的承诺，总在磨损与剪边中被侵蚀。',
        reward: { shards: 70, resources: { k: 200 } },
      },
      {
        title: '读取印记',
        text: '图案属于某个城邦。钱币流通到哪里，那个城邦的信用与军队就延伸到哪里。',
        reward: { tickets: 8, shards: 120 },
      },
    ],
  },
  {
    id: 'relic_paper',
    era: 4,
    name: '纸坊残帘',
    summary: '水池边晾着半张未干的纸，帘子上还粘着纤维。',
    propId: 'paperMill',
    stages: [
      {
        title: '揭下湿纸',
        text: '纸面薄而均匀，边缘留着手工抄纸的毛边。与简牍相比，它轻得几乎不像能保存文字的东西。',
        reward: { shards: 60, tickets: 5 },
      },
      {
        title: '辨认纤维',
        text: '纤维来自树皮、麻头与破布。原料越普通，纸就越便宜，也越可能进入寻常人家的书桌。',
        reward: { shards: 90, resources: { k: 320 } },
      },
      {
        title: '查看字迹',
        text: '纸上是一份抄写的账目与半页经文。书写成本下降之后，帝国与信仰都找到了新的传播方式。',
        reward: { tickets: 10, shards: 160 },
      },
    ],
  },
  {
    id: 'relic_silk',
    era: 4,
    name: '关市过所',
    summary: '关隘遗址里出土了一枚写着人名与货物的木简。',
    propId: 'caravanGate',
    stages: [
      {
        title: '释读人名',
        text: '简上记着商人的姓名、随行人数与货物种类。跨地域的移动，需要被写成可以被检查的文字。',
        reward: { shards: 60, tickets: 5 },
      },
      {
        title: '清点货物',
        text: '丝绸、香料与马匹被分别登记。商路运送的不只是奢侈品，也有军需、粮食与日常用品。',
        reward: { shards: 90, resources: { m: 300 } },
      },
      {
        title: '追溯路线',
        text: '过所上的关名指向数千里之外的另一个市场。货物与观念沿着同一套关卡与驿站缓慢移动。',
        reward: { tickets: 10, shards: 160 },
      },
    ],
  },
  {
    id: 'relic_wall',
    era: 4,
    name: '烽燧炭痕',
    summary: '烽燧台基上留着一层被火烧硬的黄土。',
    propId: 'wall',
    stages: [
      {
        title: '清理台基',
        text: '台基四周散着柴灰与碎陶。这里不是孤立的墙体，而是一套需要长期驻守与补给的设施。',
        reward: { shards: 60, tickets: 5 },
      },
      {
        title: '辨认信号',
        text: '不同位置的炭痕深浅不一，可能对应不同的烽火等级。消息被压缩成可以在夜里辨认的光。',
        reward: { shards: 90, resources: { i: 140 } },
      },
      {
        title: '重读边墙',
        text: '墙体多次加高又修补，说明边境并非一条固定的线。防御、贸易与迁徙在同一条墙下反复交织。',
        reward: { tickets: 10, shards: 160 },
      },
    ],
  },
];

export const RELIC_MAP = new Map(RELICS.map((relic) => [relic.id, relic]));

export function getRelic(id: string): Relic | undefined {
  return RELIC_MAP.get(id);
}

export function getEraRelics(eraId: number): Relic[] {
  return RELICS.filter((relic) => relic.era === eraId);
}

export function getRelicStage(save: SaveV1, relicId: string): number {
  return save.relicProgress[relicId] ?? 0;
}
