import { useEffect, useState } from 'react';
import type { Era } from '../../game/types';

type Props = { from: Era; to: Era; onDone: () => void };

const PARTICLES = Array.from({ length: 22 }, (_, index) => {
  const angle = (index / 22) * Math.PI * 2;
  const radius = 180 + (index % 4) * 70;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius * 0.55 - 40,
    delay: (index % 6) * 0.08,
    size: 3 + (index % 3) * 2,
  };
});

export function EraCinematic({ from, to, onDone }: Props) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), 3100);
    const doneTimer = window.setTimeout(onDone, 3700);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div className={`era-cine${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label={`进入${to.name}`}>
      <div className="era-cine__veil" />
      <div className="era-cine__sun" aria-hidden="true">
        <span className="era-cine__ring era-cine__ring--1" />
        <span className="era-cine__ring era-cine__ring--2" />
        <span className="era-cine__ring era-cine__ring--3" />
        <span className="era-cine__glow" />
        {PARTICLES.map((particle, index) => (
          <span
            key={index}
            className="era-cine__particle"
            style={{
              '--x': `${particle.x}px`,
              '--y': `${particle.y}px`,
              '--delay': `${particle.delay}s`,
              '--size': `${particle.size}px`,
            } as React.CSSProperties}
          />
        ))}
      </div>

      <div className="era-cine__content">
        <span className="era-cine__eyebrow">时代推进 · ERA {String(to.id).padStart(2, '0')}</span>
        <span className="era-cine__from">{from.name}</span>
        <span className="era-cine__arrow" aria-hidden="true">↓</span>
        <h2 className="era-cine__title">{to.name}</h2>
        <p className="era-cine__sub">{to.subtitle}</p>
        <div className="era-cine__rule" />
        <p className="era-cine__line">
          火塘熄灭之后，第一块铜矿石被投进窑炉。人们第一次听见金属冷却时的收缩声。
        </p>
      </div>
    </div>
  );
}
