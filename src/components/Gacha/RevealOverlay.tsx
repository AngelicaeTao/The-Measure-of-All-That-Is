import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CARD_MAP } from '../../content/cards';
import { RARITY_META, type PullResult, type Rarity } from '../../game/types';
import { playPaper, playSealCrack, playStamp } from '../../lib/sfx';
import { CardFrame } from '../Card/CardFrame';

type Phase = 'sealed' | 'breaking' | 'revealing' | 'summary';

type Props = {
  results: PullResult[];
  gift: PullResult | null;
  onClose: () => void;
  onInspect?: (cardId: string) => void;
};

const REVEAL_MS: Record<Rarity, number> = {
  common: 1300,
  rare: 1600,
  epic: 2100,
  legendary: 2700,
  foundational: 3300,
};

const PHASE_COPY: Record<Phase, { title: string; sub: string }> = {
  sealed: {
    title: '档案匣已封存',
    sub: '火漆完整，尘埃落定。每一份知识都曾被时间压住。',
  },
  breaking: {
    title: '火漆正在开裂',
    sub: '封泥碎开的声音很轻，但人类为此走了很久。',
  },
  revealing: {
    title: '知识正在显影',
    sub: '铜版线逐笔刻下。请看清它，再决定是否采用。',
  },
  summary: {
    title: '本次收录',
    sub: '档案已入馆。采用后才会进入文明视窗。',
  },
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function RevealOverlay({ results, gift, onClose, onInspect }: Props) {
  const [phase, setPhase] = useState<Phase>('sealed');
  const [revealedCount, setRevealedCount] = useState(0);
  const timers = useRef<number[]>([]);

  const allResults = gift ? [...results, gift] : results;
  const highest = allResults.reduce<PullResult | null>((best, current) => {
    if (!best) return current;
    return RARITY_META[current.rarity].order > RARITY_META[best.rarity].order
      ? current
      : best;
  }, null);
  const highestRarity: Rarity = highest?.rarity ?? 'common';
  const isSingle = results.length === 1 && !gift;
  const highestCard = highest ? CARD_MAP.get(highest.cardId) : undefined;
  const stagger = isSingle ? 0 : 160;
  const revealMs = isSingle
    ? REVEAL_MS[highestRarity]
    : stagger * (allResults.length - 1) + 950 + 500;

  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  };

  useEffect(() => {
    clearTimers();
    if (results.length === 0) return;

    if (prefersReducedMotion()) {
      setPhase('summary');
      return;
    }

    setPhase('sealed');
    timers.current.push(
      window.setTimeout(() => {
        playSealCrack();
        setPhase('breaking');
      }, 900),
      window.setTimeout(() => {
        playPaper();
        setPhase('revealing');
      }, 1550),
      window.setTimeout(() => {
        playStamp();
        setPhase('summary');
      }, 1550 + revealMs),
    );

    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results, gift]);

  useEffect(() => {
    if (phase !== 'revealing') {
      setRevealedCount(0);
      return;
    }
    const timers = allResults.map((_, index) =>
      window.setTimeout(() => setRevealedCount(index + 1), 700 + stagger * index),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, allResults.length, stagger]);

  if (results.length === 0) return null;

  const skip = () => {
    clearTimers();
    playStamp();
    setPhase('summary');
  };

  return (
    <div
      className={`reveal reveal--${phase} reveal--${highestRarity}`}
      role="dialog"
      aria-modal="true"
      aria-label="抽卡结果"
    >
      <div className="reveal__vignette" />
      <div className="reveal__gold" />

      {Array.from({ length: 14 }).map((_, index) => (
        <span
          key={index}
          className="reveal__dust"
          style={
            {
              left: `${8 + ((index * 61) % 84)}%`,
              top: `${14 + ((index * 37) % 70)}%`,
              animationDelay: `${(index % 7) * 0.35}s`,
              animationDuration: `${2.4 + (index % 4) * 0.6}s`,
            } as CSSProperties
          }
        />
      ))}

      {phase !== 'summary' ? (
        <button type="button" className="reveal__skip" onClick={skip}>
          跳过仪式
        </button>
      ) : null}

      <div className="reveal__ledger" aria-live="polite">
        <div className="reveal__eyebrow">大档案馆 · 开封仪式</div>
        <h2 className="reveal__headline">{PHASE_COPY[phase].title}</h2>
        <p className="reveal__sub">{PHASE_COPY[phase].sub}</p>

        <div className="reveal__stage">
          {phase === 'sealed' || phase === 'breaking' ? (
            <>
              <div className="reveal__seal">藏</div>
              <p className="reveal__weight">
                发现的重量，不在于它有多亮，而在于它让后来的人少走了多少弯路。
              </p>
            </>
          ) : null}

          {phase === 'revealing' ? (
            <div className="reveal__reveal">
              <div
                className={`reveal__cards${isSingle ? ' reveal__cards--single' : ''}`}
              >
                {allResults.map((result, index) => {
                  const card = CARD_MAP.get(result.cardId);
                  if (!card) return null;
                  return (
                    <div
                      className="reveal__card"
                      key={`${result.cardId}-${index}`}
                      data-rarity={result.rarity}
                      style={
                        { '--delay': `${index * stagger}ms` } as CSSProperties
                      }
                    >
                      <div className="reveal__flipper">
                        <div className="reveal__face reveal__face--back">
                          <span className="reveal__drawer-no mono">
                            NO.{String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="reveal__drawer-mark">档</span>
                        </div>
                        <div className="reveal__face reveal__face--front">
                          <CardFrame card={card} mini={!isSingle} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="reveal__rail" aria-hidden="true">
                {allResults.map((result, index) => (
                  <span
                    className={`reveal__rail-seg${
                      index < revealedCount ? ' is-filled' : ''
                    }`}
                    data-rarity={result.rarity}
                    key={`${result.cardId}-${index}`}
                  />
                ))}
              </div>
              <p className="reveal__counter" aria-live="polite">
                逐格显影 · {revealedCount} / {allResults.length}
              </p>
            </div>
          ) : null}

          {phase === 'summary' ? (
            <div className="reveal__summary">
              <div className="reveal__summary-title">馆藏登记 · 共 {allResults.length} 份</div>
              {onInspect ? (
                <p className="reveal__summary-hint">点击条目查看档案详情</p>
              ) : null}
              <div className="reveal__list">
                {allResults.map((result, index) => {
                  const card = CARD_MAP.get(result.cardId);
                  if (!card) return null;
                  const isGift = Boolean(gift && index === allResults.length - 1);
                  return (
                    <button
                      type="button"
                      className={`reveal__row${onInspect ? ' reveal__row--action' : ''}`}
                      key={`${result.cardId}-${index}`}
                      onClick={() => onInspect?.(result.cardId)}
                      disabled={!onInspect}
                    >
                      <span
                        className="reveal__row-rarity"
                        style={{ background: RARITY_META[result.rarity].color }}
                      />
                      <span className="reveal__row-name">{card.name}</span>
                      <span className="reveal__row-rarity-name">
                        {RARITY_META[result.rarity].name}
                      </span>
                      <span className="reveal__row-tag">
                        {isGift
                          ? '新手补赠'
                          : result.isNew
                            ? '新收录'
                            : `重复 +${result.shards} 碎片`}
                      </span>
                    </button>
                  );
                })}
              </div>

              {highestCard ? (
                <div className="reveal__highlight">
                  <div className="reveal__highlight-kicker">发现的分量</div>
                  <div className="reveal__highlight-name">{highestCard.name}</div>
                  <p className="reveal__highlight-line">
                    {highestCard.revealLine ?? highestCard.desc}
                  </p>
                </div>
              ) : null}

              <div className="reveal__actions">
                <button type="button" className="btn btn--gold" onClick={onClose}>
                  收入档案
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
