import { useState } from 'react';
import { useGameStore } from '../../game/store';
import { getNodeBonus } from '../../game/economy';
import { useProduction } from '../../hooks/useProduction';
import {
  RESOURCE_META,
  formatAmount,
  formatRate,
  type ResourceKey,
} from '../../game/types';

const KEYS: ResourceKey[] = ['k', 'm', 'i'];

export function ResourceBar() {
  const save = useGameStore((state) => state.save);
  const production = useProduction();
  const bonus = getNodeBonus(save);
  const [open, setOpen] = useState(false);

  return (
    <header className={`hud${open ? ' is-open' : ''}`}>
      <div className="hud__bar">
        <div className="hud__brand">
          <span className="hud__brand-mark">万</span>
          <span className="hud__brand-copy">
            <span className="hud__brand-name">万物的尺度</span>
            <span className="hud__brand-sub">THE MEASURE</span>
          </span>
        </div>

        <div className="hud__resources" role="group" aria-label="资源">
          {KEYS.map((key) => (
            <div
              key={key}
              className={`resource-pill resource-pill--${key}`}
              title={`${RESOURCE_META[key].name}：${save.resources[key].toFixed(1)}`}
              aria-label={`${RESOURCE_META[key].name} ${formatAmount(save.resources[key])}`}
            >
              <span className="resource-pill__icon" aria-hidden="true">
                {RESOURCE_META[key].glyph}
              </span>
              <span className="resource-pill__value">
                {formatAmount(save.resources[key])}
              </span>
            </div>
          ))}

          <div
            className="resource-pill resource-pill--t"
            title={`求知券：${save.tickets}`}
            aria-label={`求知券 ${save.tickets}`}
          >
            <span className="resource-pill__icon" aria-hidden="true">
              券
            </span>
            <span className="resource-pill__value">{save.tickets}</span>
          </div>
        </div>

        <button
          type="button"
          className="hud__prod-toggle"
          aria-expanded={open}
          aria-controls="hud-production"
          onClick={() => setOpen((value) => !value)}
          title={open ? '收起产出速率' : '展开产出速率'}
        >
          <span className="hud__prod-tri" aria-hidden="true" />
          <span className="hud__prod-label">产出</span>
        </button>
      </div>

      {open ? (
        <div className="hud__prod" id="hud-production">
          <div className="hud__prod-inner">
            {KEYS.map((key) => (
              <div className="hud__prod-cell" key={key}>
                <span className="hud__prod-key">
                  {RESOURCE_META[key].name} / 秒
                </span>
                <span className="hud__prod-rate">
                  +{formatRate(production.total[key])}
                  <small>/s</small>
                </span>
                <span className="hud__prod-sub">
                  基础 {formatAmount(production.base[key])} · 档案{' '}
                  {formatAmount(production.total[key] - production.base[key])}
                </span>
              </div>
            ))}

            <div className="hud__prod-bonus">
              {KEYS.map((key) =>
                bonus[key] > 0 ? (
                  <span className="chip chip--gold" key={key}>
                    {RESOURCE_META[key].name} +{Math.round(bonus[key] * 100)}%
                  </span>
                ) : null,
              )}
              <span className="chip">节点加成</span>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
