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
