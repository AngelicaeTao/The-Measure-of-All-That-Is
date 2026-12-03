export type Notable = {
  id: string;
  era: number;
  name: string;
  title: string;
  years: string;
  intro: string;
  lines: string[];
  reward: { tickets: number; shards: number };
};

export const NOTABLES: Notable[] = [
  {
    id: 'notable_keeper',
    era: 1,
    name: '守火者',
    title: '营地的老人',
    years: '蒙昧时代',
    intro: '她守着火塘已经很多年。没有人记得她年轻时的事，但所有人都记得她教过的火。',
    lines: [
      '火不是我们的。我们只是这段时间里，替后来的人看着它。',
      '你们把石头的形状记下来，我明白。可火要怎么记？只能一遍一遍地教。',
      '去画吧。画在洞里，画得丑也没关系。以后有人看见，就知道我们在这儿活过。',
    ],
    reward: { tickets: 15, shards: 40 },
  },
  {
    id: 'notable_scribe',
    era: 2,
    name: '泥板书吏',
    title: '神庙的记录者',
    years: '青铜时代',
    intro: '他的手指被湿泥泡得发白，腰间挂着削尖的芦苇笔。他记得城里每一笔粮食的去向。',
    lines: [
      '你说的话会消失，我刻的字不会。所以说话要小心，写字更要小心。',
      '账目不是为了记住，是为了让某一天可以对质。',
      '有人说我们在浪费时间。可没有这些泥板，王和农夫之间就只剩下刀。',
    ],
    reward: { tickets: 20, shards: 300 },
  },
  {
    id: 'notable_smith',
    era: 3,
    name: '游方铁匠',
    title: '带着风箱的匠人',
    years: '铁器时代',
    intro: '他背着一只风箱走遍城邦，袖口全是烧焦的洞。他相信铁会改变一切，也担心铁只会让战争更便宜。',
    lines: [
      '青铜要等两样石头碰在一起，铁只要有一炉好火和足够的耐心。',
      '我打的每一把犁，都可能被回炉成一把刀。手艺不管用途，人得管。',
      '字母把话留给后人，铁把力气留给当下。两样都好，也都危险。',
    ],
    reward: { tickets: 25, shards: 600 },
  },
  {
    id: 'notable_translator',
    era: 4,
    name: '丝路译僧',
    title: '往返于商路与寺院的译者',
    years: '帝国时代',
    intro: '他一生在几种语言之间搬动句子，既替商队写契，也替寺院译经。他见过帝国最繁华的关市，也见过边墙下被遗弃的行李。',
    lines: [
      '翻译不是把词换掉，是替另一种生活找一个能落脚的说法。',
      '纸便宜了，争论也变多了。以前只有王能说话，现在一个县衙都能贴出告示。',
      '商队带来远方的神，也带来远方的病。路从来不只运好东西。',
    ],
    reward: { tickets: 30, shards: 1000 },
  },
];

export const NOTABLE_MAP = new Map(
  NOTABLES.map((notable) => [notable.id, notable]),
);

export function getNotable(id: string): Notable | undefined {
  return NOTABLE_MAP.get(id);
}

export function getEraNotables(eraId: number): Notable[] {
  return NOTABLES.filter((notable) => notable.era === eraId);
}
