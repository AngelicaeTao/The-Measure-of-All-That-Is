import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CARD_MAP } from '../../content/cards';
import { RARITY_META, type PullResult, type Rarity } from '../../game/types';
import {
  buzz,
  playCeremony,
  playPaper,
  playSealCrack,
  playStamp,
} from '../../lib/sfx';
import { CardFrame } from '../Card/CardFrame';

type Phase = 'sealed' | 'breaking' | 'ceremony' | 'revealing' | 'summary';

type Moment = {
  rarity: Rarity;
  name: string;
};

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

const CEREMONY_MS = 2100;
const TEN_PACE_MS = 480;

const PHASE_COPY: Record<Phase, { title: string; sub: string }> = {
  sealed: {
    title: '档案匣已封存',
    sub: '火漆完整，尘埃落定。每一份知识都曾被时间压住。',
  },
  breaking: {
    title: '火漆正在开裂',
    sub: '封泥碎开的声音很轻，但人类为此走了很久。',
  },
  ceremony: {
    title: '传世档案现世',
    sub: '有些发现不属于一个时代，它把时代往前推了一段。',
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

function isHighRarity(rarity: Rarity): boolean {
  return rarity === 'legendary' || rarity === 'foundational';
}

export function RevealOverlay({ results, gift, onClose, onInspect }: Props) {
  const [phase, setPhase] = useState<Phase>('sealed');
  const [opened, setOpened] = useState<boolean[]>([]);
  const [moment, setMoment] = useState<Moment | null>(null);
  const [autoRun, setAutoRun] = useState(false);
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
  const tenMode = !isSingle && allResults.length > 1;
  const highestCard = highest ? CARD_MAP.get(highest.cardId) : undefined;
  const stagger = isSingle ? 0 : 80;
  const revealMs = isSingle
    ? REVEAL_MS[highestRarity]
    : stagger * (allResults.length - 1) + 950 + 500;

  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (results.length === 0) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [results.length]);

  useEffect(() => {
    clearTimers();
    setOpened(Array(allResults.length).fill(false));
    setMoment(null);
    setAutoRun(false);
    if (results.length === 0) return;

    if (prefersReducedMotion()) {
      setPhase('summary');
      return;
    }

    setPhase('sealed');
    const nextTimers = [
      window.setTimeout(() => {
        playSealCrack();
        setPhase('breaking');
      }, 900),
    ];

    if (!tenMode && isHighRarity(highestRarity)) {
      nextTimers.push(
        window.setTimeout(() => {
          buzz([0, 26, 34, 60]);
          playCeremony();
          setPhase('ceremony');
        }, 1550),
        window.setTimeout(() => {
          playPaper();
          setPhase('revealing');
        }, 1550 + CEREMONY_MS),
        window.setTimeout(() => {
          playStamp();
          setPhase('summary');
        }, 1550 + CEREMONY_MS + revealMs),
      );
    } else {
      nextTimers.push(
        window.setTimeout(() => {
          playPaper();
          setPhase('revealing');
        }, 1550),
      );
      if (!tenMode) {
        nextTimers.push(
          window.setTimeout(() => {
            playStamp();
            setPhase('summary');
          }, 1550 + revealMs),
        );
      }
    }
    timers.current.push(...nextTimers);

    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results, gift]);

  useEffect(() => {
    if (!moment) return;
    const timer = window.setTimeout(() => setMoment(null), CEREMONY_MS);
    return () => window.clearTimeout(timer);
  }, [moment]);

  useEffect(() => {
    if (!tenMode || phase !== 'revealing' || moment) return;
    if (opened.length !== allResults.length) return;
    if (!opened.every(Boolean)) return;
    const timer = window.setTimeout(() => {
      playStamp();
      setPhase('summary');
    }, 650);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, phase, tenMode, moment, allResults.length]);

  useEffect(() => {
    if (!autoRun || !tenMode || phase !== 'revealing' || moment) return;
    if (opened.length !== allResults.length) return;
    const nextIndex = opened.findIndex((value) => !value);
    if (nextIndex === -1) {
      setAutoRun(false);
      return;
    }
    const timer = window.setTimeout(() => openCard(nextIndex), TEN_PACE_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRun, opened, phase, tenMode, moment, allResults.length]);

  if (results.length === 0) return null;

  const openedCount = tenMode
    ? opened.filter(Boolean).length
    : phase === 'revealing' || phase === 'summary'
      ? 1
      : 0;

  function openCard(index: number) {
    if (!tenMode || moment) return;
    if (opened[index]) return;
    const result = allResults[index];
    if (!result) return;
    const card = CARD_MAP.get(result.cardId);
    setOpened((current) => {
      if (current[index]) return current;
      const next = [...current];
      next[index] = true;
      return next;
    });
    playPaper();
    if (isHighRarity(result.rarity)) {
      setAutoRun(false);
      setMoment({ rarity: result.rarity, name: card?.name ?? '' });
      buzz([0, 26, 34, 60]);
      playCeremony();
    } else {
      buzz(6);
    }
  }

  const skip = () => {
    clearTimers();
    setAutoRun(false);
    setMoment(null);
    playStamp();
    setPhase('summary');
  };

  const headline =
    phase === 'ceremony'
      ? `${RARITY_META[highestRarity].name}档案现世`
      : PHASE_COPY[phase].title;
  const sub =
    phase === 'ceremony' && highestCard
      ? highestCard.revealLine ?? PHASE_COPY.ceremony.sub
      : phase === 'revealing' && tenMode
        ? '点击档案逐格开封，或按「连续开封」自动推进。'
        : PHASE_COPY[phase].sub;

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
        <h2 className="reveal__headline">{headline}</h2>
        <p className="reveal__sub">{sub}</p>

        <div className="reveal__stage">
          {phase === 'sealed' || phase === 'breaking' ? (
            <>
              <div className="reveal__seal">藏</div>
              <p className="reveal__weight">
                发现的重量，不在于它有多亮，而在于它让后来的人少走了多少弯路。
              </p>
            </>
          ) : null}

          {phase === 'ceremony' ? (
            <div className={`reveal__ceremony is-${highestRarity}`}>
              <div className="reveal__rays" aria-hidden="true" />
              <div className="reveal__ceremony-seal">
                {highestRarity === 'foundational' ? '基' : '传'}
              </div>
              <div className="reveal__ceremony-kicker">
                {RARITY_META[highestRarity].name} · 现世
              </div>
              {highestCard ? (
                <div className="reveal__ceremony-name">{highestCard.name}</div>
              ) : null}
            </div>
          ) : null}

          {phase === 'revealing' ? (
            <div className="reveal__reveal">
              <div
                className={`reveal__cards${isSingle ? ' reveal__cards--single' : ''}`}
              >
                {allResults.map((result, index) => {
                  const card = CARD_MAP.get(result.cardId);
                  if (!card) return null;
                  const isOpen = tenMode ? Boolean(opened[index]) : true;
                  return (
                    <div
                      className={`reveal__card${isOpen ? ' is-open' : ''}${
                        tenMode ? ' reveal__card--tap' : ' reveal__card--auto'
                      }`}
                      key={`${result.cardId}-${index}`}
                      data-rarity={result.rarity}
                      style={
                        { '--delay': `${index * stagger}ms` } as CSSProperties
                      }
                      role={tenMode ? 'button' : undefined}
                      tabIndex={tenMode ? 0 : undefined}
                      aria-label={
                        tenMode
                          ? isOpen
                            ? card.name
                            : `第 ${index + 1} 份档案，点击开封`
                          : undefined
                      }
                      onClick={() => openCard(index)}
                      onKeyDown={(event) => {
                        if (!tenMode) return;
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openCard(index);
                        }
                      }}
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
                      index < openedCount ? ' is-filled' : ''
                    }`}
                    data-rarity={result.rarity}
                    key={`${result.cardId}-${index}`}
                  />
                ))}
              </div>
              <p className="reveal__counter" aria-live="polite">
                {tenMode
                  ? `点击档案逐格开封 · ${openedCount} / ${allResults.length}`
                  : `逐格显影 · ${openedCount} / ${allResults.length}`}
              </p>

              {tenMode ? (
                <div className="reveal__pacing">
                  <button
                    type="button"
                    className="reveal__pace"
                    onClick={() => setAutoRun((value) => !value)}
                    disabled={openedCount === allResults.length}
                  >
                    {autoRun ? '停止连续开封' : '连续开封'}
                  </button>
                  <span className="reveal__pace-hint">
                    {autoRun
                      ? '每一份都要看清'
                      : '手点一张一张，或让它自己走'}
                  </span>
                </div>
              ) : null}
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

      {moment ? (
        <div
          className={`relic-moment is-${moment.rarity}`}
          role="status"
          aria-live="polite"
        >
          <div className="relic-moment__rays" aria-hidden="true" />
          <div className="relic-moment__seal">
            {moment.rarity === 'foundational' ? '基' : '传'}
          </div>
          <div className="relic-moment__kicker">
            {RARITY_META[moment.rarity].name} · 现世
          </div>
          <div className="relic-moment__name">{moment.name}</div>
        </div>
      ) : null}
    </div>
  );
}
