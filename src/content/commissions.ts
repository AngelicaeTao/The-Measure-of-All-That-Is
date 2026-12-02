import type { Category } from '../game/types';

export type CommissionMetric =
  | 'pulls'
  | 'adopted'
  | 'lit'
  | 'events'
  | 'poi'
  | 'notables'
  | 'cards';

export type Commission = {
  id: string;
  hall: Category;
  title: string;
  desc: string;
  metric: CommissionMetric;
  target: number;
  tickets: number;
  shards?: number;
  blueprints?: number;
};

export const COMMISSIONS: Commission[] = [
  {
    id: 'sci_pulls',
    hall: 'science',
    title: '调阅三份档案',
    desc: '格致院需要更多样本。去综合文库调阅三次。',
    metric: 'pulls',
    target: 3,
    tickets: 2,
  },
  {
    id: 'sci_lit',
    hall: 'science',
    title: '点亮一个节点',
    desc: '把一条可验证的知识接进科技树。',
    metric: 'lit',
    target: 1,
    tickets: 2,
    shards: 10,
  },
  {
    id: 'sci_poi',
    hall: 'science',
    title: '解读一处遗物',
    desc: '格致院想知道，场景里那些旧东西究竟怎么被使用。',
    metric: 'poi',
    target: 1,
    tickets: 2,
    shards: 15,
  },
  {
    id: 'eng_adopt',
    hall: 'engineering',
    title: '采用两张档案',
    desc: '天工坊需要能立刻上手的方案，而不是纸面理论。',
    metric: 'adopted',
    target: 2,
    tickets: 2,
    shards: 10,
  },
  {
    id: 'eng_cards',
    hall: 'engineering',
    title: '收录一份新档案',
    desc: '任何新材料都值得先放进库房，再决定怎么用。',
    metric: 'cards',
    target: 1,
    tickets: 2,
    blueprints: 1,
  },
  {
    id: 'eng_lit',
    hall: 'engineering',
    title: '点亮两个节点',
    desc: '天工坊想把两条工序接到一起，看看会不会更快。',
    metric: 'lit',
    target: 2,
    tickets: 3,
    blueprints: 1,
  },
  {
    id: 'hum_event',
    hall: 'humanities',
    title: '完成一次时代抉择',
    desc: '人文馆需要新的口述材料。去听一段正在发生的历史。',
    metric: 'events',
    target: 1,
    tickets: 3,
    shards: 20,
  },
  {
    id: 'hum_poi',
    hall: 'humanities',
    title: '调查一处场景遗物',
    desc: '先观察，再记录。人文馆不急着给结论。',
    metric: 'poi',
    target: 1,
    tickets: 2,
    shards: 15,
  },
  {
    id: 'hum_notable',
    hall: 'humanities',
    title: '聆听一位名人',
    desc: '有人正在营地停留。人文馆希望你把这段对话留下来。',
    metric: 'notables',
    target: 1,
    tickets: 3,
    shards: 20,
  },
  {
    id: 'phi_adopt',
    hall: 'philosophy',
    title: '采用三张档案',
    desc: '思辨阁想看看，不同门类放在一起会不会互相反驳。',
    metric: 'adopted',
    target: 3,
    tickets: 2,
    shards: 20,
  },
  {
    id: 'phi_cards',
    hall: 'philosophy',
    title: '收录两份档案',
    desc: '新的概念需要新的词。先去档案里找找。',
    metric: 'cards',
    target: 2,
    tickets: 3,
    shards: 15,
  },
  {
    id: 'phi_events',
    hall: 'philosophy',
    title: '做出两次抉择',
    desc: '选择本身也值得被研究。思辨阁想知道你依据什么做决定。',
    metric: 'events',
    target: 2,
    tickets: 3,
    blueprints: 1,
  },
];

export const COMMISSION_MAP = new Map(
  COMMISSIONS.map((commission) => [commission.id, commission]),
);

export function getCommission(id: string): Commission | undefined {
  return COMMISSION_MAP.get(id);
}
