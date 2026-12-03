import type { ResourceKey, Resources } from '../game/types';

export type ChoiceEffect = {
  tickets?: number;
  shards?: number;
  resources?: Partial<Resources>;
  bonus?: { resource: ResourceKey; pct: number };
};

export type ChoiceOption = {
  id: string;
  title: string;
  desc: string;
  result: string;
  effect: ChoiceEffect;
};

export type EraChoice = {
  id: string;
  era: number;
  title: string;
  prompt: string;
  options: ChoiceOption[];
};

export const ERA_CHOICES: EraChoice[] = [
  {
    id: 'choice_fire_road',
    era: 1,
    title: '火种与迁徙',
    prompt:
      '营地的柴薪开始变少。守火者问你：是留下来把火塘砌得更深，还是带着火种沿河去寻找新的营地？',
    options: [
      {
        id: 'stay',
        title: '留下，砌深火塘',
        desc: '把经验沉淀成更稳定的居所，让知识持续积累。',
        result: '营地扎下根，围火而坐的时间变长了。',
        effect: {
          tickets: 6,
          shards: 40,
          resources: { k: 60 },
          bonus: { resource: 'k', pct: 0.04 },
        },
      },
      {
        id: 'migrate',
        title: '迁徙，沿河而下',
        desc: '用熟悉换未知，换取更多材料与更远的见闻。',
        result: '队伍在河湾处停下，新的石料与木料近在手边。',
        effect: {
          tickets: 4,
          shards: 30,
          resources: { m: 50 },
          bonus: { resource: 'm', pct: 0.05 },
        },
      },
    ],
  },
  {
    id: 'choice_bronze_order',
    era: 2,
    title: '铸器与刻字',
    prompt:
      '炉火与泥板都需要人手。工匠主张先铸更多的器，书吏坚持先刻完这一批账目。你要把资源先给谁？',
    options: [
      {
        id: 'forge',
        title: '先铸器',
        desc: '让工具与武器先行，材料的产出更丰厚。',
        result: '炉火整夜不熄，铜器堆满了作坊。',
        effect: {
          tickets: 8,
          shards: 80,
          resources: { m: 120 },
          bonus: { resource: 'm', pct: 0.05 },
        },
      },
      {
        id: 'tablet',
        title: '先刻字',
        desc: '让记录与法令先行，影响力更容易扩散。',
        result: '泥板被整齐码放，城里开始引用同一套条文。',
        effect: {
          tickets: 10,
          shards: 100,
          resources: { i: 70 },
          bonus: { resource: 'i', pct: 0.05 },
        },
      },
      {
        id: 'both',
        title: '两边各让一步',
        desc: '不偏不倚，换取更均衡的补给。',
        result: '炉火与泥板各得一半，谁都没有完全满意，但都留了下来。',
        effect: {
          tickets: 6,
          shards: 90,
          resources: { k: 80, m: 60, i: 40 },
          bonus: { resource: 'k', pct: 0.03 },
        },
      },
    ],
  },
  {
    id: 'choice_iron_path',
    era: 3,
    title: '铁与文法',
    prompt:
      '铁炉需要更多炭与匠人，字母学校却连一块像样的石板都没有。铁匠说没有器具就没有城邦，教师说没有文字就没有公民。你要先把资源投向哪一边？',
    options: [
      {
        id: 'forge',
        title: '先铸铁',
        desc: '让农具与武器先行，材料产出更加丰厚。',
        result: '铁砧声整夜不停，新的犁头与刃口堆满了工棚。',
        effect: {
          tickets: 12,
          shards: 140,
          resources: { m: 260 },
          bonus: { resource: 'm', pct: 0.06 },
        },
      },
      {
        id: 'letters',
        title: '先立文法',
        desc: '让书写与制度先行，影响力更容易扩散。',
        result: '字母被刻上石墙，城邦开始用同一套文字发布公告。',
        effect: {
          tickets: 14,
          shards: 180,
          resources: { i: 120 },
          bonus: { resource: 'i', pct: 0.06 },
        },
      },
      {
        id: 'both',
        title: '铁与文法并行',
        desc: '把资源分摊给两边，换取更均衡的长期收益。',
        result: '铁炉与学校各自得到一半，进度都不快，却没有一边被放弃。',
        effect: {
          tickets: 10,
          shards: 160,
          resources: { k: 150, m: 120, i: 80 },
          bonus: { resource: 'k', pct: 0.035 },
        },
      },
    ],
  },
  {
    id: 'choice_empire_way',
    era: 4,
    title: '纸与路',
    prompt:
      '纸坊要扩建，驿道要维护，边墙的烽燧又在催要补给。三份文书同时摆在案上，而国库只能先批一份。你要让帝国先长出哪一种能力？',
    options: [
      {
        id: 'paper',
        title: '先扩纸坊',
        desc: '让文书与教育先行，知识与影响力增长更快。',
        result: '纸坊的帘子一张接一张晾起，抄写员开始在各县出现。',
        effect: {
          tickets: 16,
          shards: 240,
          resources: { k: 400 },
          bonus: { resource: 'k', pct: 0.06 },
        },
      },
      {
        id: 'road',
        title: '先修驿道',
        desc: '让道路与驿站先行，材料与调度更加顺畅。',
        result: '新的里程碑沿着旧路立起，驿马可以在更短的时间里换乘。',
        effect: {
          tickets: 14,
          shards: 220,
          resources: { m: 350 },
          bonus: { resource: 'm', pct: 0.06 },
        },
      },
      {
        id: 'both',
        title: '纸路并进',
        desc: '把资源分给文书与道路，换取更均衡的长期收益。',
        result: '纸坊与驿道各得一半，帝国没有哪一边特别快，却都能继续运转。',
        effect: {
          tickets: 12,
          shards: 260,
          resources: { k: 260, m: 220, i: 120 },
          bonus: { resource: 'i', pct: 0.04 },
        },
      },
    ],
  },
];

export const ERA_CHOICE_MAP = new Map(
  ERA_CHOICES.map((choice) => [choice.id, choice]),
);

export function getEraChoices(eraId: number): EraChoice[] {
  return ERA_CHOICES.filter((choice) => choice.era === eraId);
}

export function getPendingChoice(
  eraId: number,
  choices: Record<string, string>,
): EraChoice | null {
  return (
    getEraChoices(eraId).find((choice) => !choices[choice.id]) ?? null
  );
}

export function getChoiceBonus(choices: Record<string, string>): {
  k: number;
  m: number;
  i: number;
} {
  const bonus = { k: 0, m: 0, i: 0 };
  for (const choice of ERA_CHOICES) {
    const picked = choices[choice.id];
    if (!picked) continue;
    const option = choice.options.find((item) => item.id === picked);
    if (option?.effect.bonus) {
      bonus[option.effect.bonus.resource] += option.effect.bonus.pct;
    }
  }
  return bonus;
}
