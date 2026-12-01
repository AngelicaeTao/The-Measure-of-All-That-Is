import { useGameStore } from '../../game/store';
import {
  RESOURCE_META,
  formatAmount,
  type ResourceKey,
} from '../../game/types';

const KEYS: ResourceKey[] = ['k', 'm', 'i'];

export function ResourceBar() {
  const save = useGameStore((state) => state.save);

  return (
    <header className="hud">
      <div className="hud__inner">
        <div className="hud__brand">
          <span className="hud__brand-mark">万</span>
          <span>
            <span className="hud__brand-name">万物的尺度</span>
            <span className="hud__brand-sub">THE MEASURE</span>
          </span>
        </div>

        <div className="hud__resources">
          {KEYS.map((key) => (
            <div
              key={key}
              className={`resource-pill resource-pill--${key}`}
              title={`${RESOURCE_META[key].name}：${save.resources[key].toFixed(1)}`}
            >
              <span className="resource-pill__icon">
                {RESOURCE_META[key].glyph}
              </span>
              <span>
                <span className="resource-pill__label">
                  {RESOURCE_META[key].name}
                </span>
                <span className="resource-pill__value">
                  {formatAmount(save.resources[key])}
                </span>
              </span>
            </div>
          ))}

          <div
            className="resource-pill resource-pill--t"
            title={`求知券：${save.tickets}`}
          >
            <span className="resource-pill__icon">券</span>
            <span>
              <span className="resource-pill__label">求知券</span>
              <span className="resource-pill__value">{save.tickets}</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
