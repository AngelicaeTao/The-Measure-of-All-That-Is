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
  { id: 'sci_pulls', hall: 'science', title: '调阅三份档案', desc: '格致院需要更多样本。去综合文库调阅三次。', metric: 'pulls', target: 3, tickets: 2 },
  { id: 'sci_lit', hall: 'science', title: '点亮一个节点', desc: '把一条可验证的知识接进科技树。', metric: 'lit', target: 1, tickets: 2, shards: 10 },
  { id: 'sci_poi', hall: 'science', title: '解读一处遗物', desc: '格致院想知道，场景里那些旧东西究竟怎么被使用。', metric: 'poi', target: 1, tickets: 2, shards: 15 },
  { id: 'eng_adopt', hall: 'engineering', title: '采用两张档案', desc: '天工坊需要能立刻上手的方案，而不是纸面理论。', metric: 'adopted', target: 2, tickets: 2, shards: 10 },
  { id: 'eng_cards', hall: 'engineering', title: '收录一份新档案', desc: '任何新材料都值得先放进库房，再决定怎么用。', metric: 'cards', target: 1, tickets: 2, blueprints: 1 },
  { id: 'hum_event', hall: 'humanities', title: '完成一次时代抉择', desc: '人文馆需要新的口述材料。去听一段正在发生的历史。', metric: 'events', target: 1, tickets: 3, shards: 20 },
  { id: 'hum_notable', hall: 'humanities', title: '聆听一位名人', desc: '有人正在营地停留。人文馆希望你把这段对话留下来。', metric: 'notables', target: 1, tickets: 3, shards: 20 },
  { id: 'phi_adopt', hall: 'philosophy', title: '采用三张档案', desc: '思辨阁想看看，不同门类放在一起会不会互相反驳。', metric: 'adopted', target: 3, tickets: 2, shards: 20 },
];

export const COMMISSION_MAP = new Map(COMMISSIONS.map((item) => [item.id, item]));
export const getCommission = (id: string) => COMMISSION_MAP.get(id);
