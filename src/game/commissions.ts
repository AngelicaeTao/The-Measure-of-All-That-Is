import type { CommissionState, SaveV1 } from './types';
import { COMMISSION_COUNT, COMMISSION_RESET_HOUR } from './types';
import {
  COMMISSIONS,
  getCommission,
  type Commission,
  type CommissionMetric,
} from '../content/commissions';
import { mulberry32 } from './rng';

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function getCommissionDayKey(now: number = Date.now()): string {
  const shifted = new Date(now - COMMISSION_RESET_HOUR * 3600 * 1000);
  return [
    shifted.getFullYear(),
    pad2(shifted.getMonth() + 1),
    pad2(shifted.getDate()),
  ].join('-');
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getCommissionMetricValue(
  save: SaveV1,
  metric: CommissionMetric,
): number {
  switch (metric) {
    case 'pulls':
      return save.pity.totalPulls;
    case 'adopted':
      return Object.values(save.cards).filter((card) => card.adopted).length;
    case 'lit':
      return Object.values(save.litNodesByEra).reduce(
        (sum, ids) => sum + ids.length,
        0,
      );
    case 'events':
      return save.events.resolved.length;
    case 'poi':
      return save.poi.interpreted.length;
    case 'notables':
      return save.notables.completed.length;
    case 'cards':
      return Object.keys(save.cards).length;
    default:
      return 0;
  }
}

export function getCommissionProgress(
  save: SaveV1,
  commission: Commission,
): number {
  const baseline = save.commissions.baseline[commission.metric] ?? 0;
  return Math.max(
    0,
    getCommissionMetricValue(save, commission.metric) - baseline,
  );
}

export function isCommissionComplete(
  save: SaveV1,
  commission: Commission,
): boolean {
  return getCommissionProgress(save, commission) >= commission.target;
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function selectDailyCommissions(
  dayKey: string,
  eraId: number,
): string[] {
  const rng = mulberry32(hashString(`${dayKey}:${eraId}`));
  const ranked = shuffle(COMMISSIONS, rng);
  const picked: Commission[] = [];
  const metrics = new Set<CommissionMetric>();

  for (const commission of ranked) {
    if (metrics.has(commission.metric)) continue;
    picked.push(commission);
    metrics.add(commission.metric);
    if (picked.length >= COMMISSION_COUNT) break;
  }

  for (const commission of ranked) {
    if (picked.length >= COMMISSION_COUNT) break;
    if (!picked.some((item) => item.id === commission.id)) {
      picked.push(commission);
    }
  }

  return picked.map((commission) => commission.id);
}

export function ensureCommissionState(
  save: SaveV1,
  now: number = Date.now(),
): CommissionState {
  const dayKey = getCommissionDayKey(now);
  if (
    save.commissions.dayKey === dayKey &&
    save.commissions.ids.length > 0
  ) {
    return save.commissions;
  }

  const ids = selectDailyCommissions(dayKey, save.eraId);
  const baseline: Record<string, number> = {};
  for (const id of ids) {
    const commission = getCommission(id);
    if (!commission) continue;
    baseline[commission.metric] = getCommissionMetricValue(
      save,
      commission.metric,
    );
  }

  return { dayKey, ids, baseline, claimed: [] };
}

export function getActiveCommissions(save: SaveV1): Commission[] {
  return save.commissions.ids.flatMap((id) => {
    const commission = getCommission(id);
    return commission ? [commission] : [];
  });
}
