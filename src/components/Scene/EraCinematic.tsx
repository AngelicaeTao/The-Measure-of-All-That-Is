import { useEffect } from 'react';
import type { Era } from '../../game/types';

type Props = {
  from: Era;
  to: Era;
  onDone: () => void;
};

const EMBERS = [
  [14, 88, 0],
  [28, 74, 1.1],
  [43, 92, 0.4],
  [58, 80, 1.7],
  [72, 90, 0.8],
  [86, 76, 2.1],
  [34, 64, 1.4],
  [66, 60, 2.4],
];

export function EraCinematic({ from, to, onDone }: Props) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 3600);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      className="cinematic"
      role="dialog"
      aria-modal="true"
      aria-label={`从${from.name}迈入${to.name}`}
    >
      <div className="cinematic__veil" />
      <div className="cinematic__glow" aria-hidden="true" />
      <div className="cinematic__embers" aria-hidden="true">
        {EMBERS.map(([left, bottom, delay], index) => (
          <span
            key={index}
            style={{
              left: `${left}%`,
              bottom: `${bottom}%`,
              animationDelay: `${delay}s`,
            }}
          />
        ))}
      </div>
      <div className="cinematic__lines" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <div className="cinematic__inscription">
        <span className="cinematic__kicker">
          文明更迭 · ERA {String(to.id).padStart(2, '0')}
        </span>
        <span className="cinematic__rule" aria-hidden="true" />
        <h2 className="cinematic__title">{to.name}</h2>
        <p className="cinematic__subtitle">{to.subtitle}</p>
        <p className="cinematic__intro">{to.intro}</p>
        <span className="cinematic__date">
          {to.id === 2
            ? '约公元前 3300 年'
            : to.id === 3
              ? '约公元前 1200 年'
              : to.id === 4
                ? '约公元前 200 年'
                : ''}
        </span>
        <span className="cinematic__from">
          {from.name}的星火，将在此延续
        </span>
      </div>
    </div>
  );
}
