import type { CommissionState, SaveV1 } from './types';
import { COMMISSION_COUNT, COMMISSION_RESET_HOUR } from './types';
import {
  COMMISSIONS,
  getCommission,
  type Commission as CommissionType,
  type CommissionMetric,
} from '../content/commissions';
import { mulberry32 } from './rng';

const pad2 = (v: number) => String(v).padStart(2, '0');

export function getCommissionDayKey(now = Date.now()): string {
  const d = new Date(now - COMMISSION_RESET_HOUR * 3600 * 1000);
  return [d.getFullYear(), pad2(d.getMonth() + 1), pad2(d.getDate())].join('-');
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getCommissionMetricValue(save: SaveV1, metric: CommissionMetric): number {
  switch (metric) {
    case 'pulls': return save.pity.totalPulls;
    case 'adopted': return Object.values(save.cards).filter((c) => c.adopted).length;
    case 'lit': return Object.values(save.litNodesByEra).reduce((n, ids) => n + ids.length, 0);
    case 'events': return save.events.resolved.length;
    case 'poi': return save.poi.interpreted.length;
    case 'notables': return save.notables.completed.length;
    case 'cards': return Object.keys(save.cards).length;
    default: return 0;
  }
}

export function getCommissionProgress(save: SaveV1, commission: CommissionType): number {
  return Math.max(0, getCommissionMetricValue(save, commission.metric) - (save.commissions.baseline[commission.metric] ?? 0));
}

export const isCommissionComplete = (save: SaveV1, commission: CommissionType) =>
  getCommissionProgress(save, commission) >= commission.target;

function shuffle<T>(items: T[], rng: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function selectDailyCommissions(dayKey: string, eraId: number): string[] {
  const rng = mulberry32(hashString(`${dayKey}:${eraId}`));
  const ranked = shuffle(COMMISSIONS, rng);
  const picked: CommissionType[] = [];
  const metrics = new Set<CommissionMetric>();
  for (const c of ranked) {
    if (metrics.has(c.metric)) continue;
    picked.push(c);
    metrics.add(c.metric);
    if (picked.length >= COMMISSION_COUNT) break;
  }
  for (const c of ranked) {
    if (picked.length >= COMMISSION_COUNT) break;
    if (!picked.some((p) => p.id === c.id)) picked.push(c);
  }
  return picked.map((c) => c.id);
}

export function ensureCommissionState(save: SaveV1, now = Date.now()): CommissionState {
  const dayKey = getCommissionDayKey(now);
  if (save.commissions.dayKey === dayKey && save.commissions.ids.length > 0) return save.commissions;
  const ids = selectDailyCommissions(dayKey, save.eraId);
  const baseline: Record<string, number> = {};
  for (const id of ids) {
    const c = getCommission(id);
    if (c) baseline[c.metric] = getCommissionMetricValue(save, c.metric);
  }
  return { dayKey, ids, baseline, claimed: [] };
}

export function getActiveCommissions(save: SaveV1): CommissionType[] {
  return save.commissions.ids.flatMap((id) => {
    const c = getCommission(id);
    return c ? [c] : [];
  });
}
