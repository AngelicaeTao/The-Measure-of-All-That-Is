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
