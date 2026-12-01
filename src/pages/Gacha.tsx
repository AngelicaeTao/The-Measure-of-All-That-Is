import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ALL_CARDS, CARD_MAP } from '../content/cards';
import { PORTRAITS } from '../content/portraits';
import {
  RARITIES,
  RARITY_META,
  formatAmount,
  formatRate,
  type PullResult,
} from '../game/types';
import {
  EPIC_PITY,
  FOUNDATIONAL_HARD_PITY,
  LEGENDARY_HARD_PITY,
  pullsUntilEpic,
  pullsUntilFoundational,
  pullsUntilLegendary,
} from '../game/gacha';
import { useGameStore } from '../game/store';
import { RevealOverlay } from '../components/Gacha/RevealOverlay';
import { CardFrame } from '../components/Card/CardFrame';
import { CardDetailModal } from '../components/Card/CardDetailModal';
import { Modal } from '../components/common/Modal';
import {
  isSfxMuted,
  playPaper,
  playSealCrack,
  toggleSfxMuted,
} from '../lib/sfx';

const HOLD_MS = 1200;

export function Gacha() {
  const save = useGameStore((state) => state.save);
  const pull = useGameStore((state) => state.pull);
  const lastPull = useGameStore((state) => state.lastPull);
  const lastGift = useGameStore((state) => state.lastGift);
  const clearPull = useGameStore((state) => state.clearPull);

  const [message, setMessage] = useState('');
  const [showRates, setShowRates] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [recent, setRecent] = useState<PullResult[]>([]);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [portraitIndex, setPortraitIndex] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);
  const [muted, setMuted] = useState(() => isSfxMuted());

  const holdActive = useRef(false);
  const holdStart = useRef(0);
  const holdFrame = useRef(0);

  const ownedCount = Object.keys(save.cards).length;
  const portrait = PORTRAITS[portraitIndex % PORTRAITS.length];

  const untilEpic = pullsUntilEpic(save.pity);
  const untilLegendary = pullsUntilLegendary(save.pity);
  const untilFoundational = pullsUntilFoundational(save.pity);
  const pityBars = [
    {
      key: 'epic',
      label: '珍稀保底',
      remain: untilEpic,
      pct: Math.min(100, (save.pity.sinceEpic / EPIC_PITY) * 100),
    },
    {
      key: 'legendary',
      label: '传世保底',
      remain: untilLegendary,
      pct: Math.min(100, (save.pity.sinceLegendary / LEGENDARY_HARD_PITY) * 100),
    },
    {
      key: 'foundational',
      label: '奠基保底',
      remain: untilFoundational,
      pct: Math.min(
        100,
        (save.pity.sinceFoundational / FOUNDATIONAL_HARD_PITY) * 100,
      ),
    },
  ];

  useEffect(() => {
    if (lastPull.length > 0) {
      setRecent(lastGift ? [...lastPull, lastGift] : lastPull);
    }
  }, [lastPull, lastGift]);

  useEffect(() => {
    PORTRAITS.forEach((item) => {
      const image = new Image();
      image.src = item.src;
    });
    const timer = window.setInterval(() => {
      setPortraitIndex((index) => (index + 1) % PORTRAITS.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(
    () => () => {
      holdActive.current = false;
      window.cancelAnimationFrame(holdFrame.current);
    },
    [],
  );

  const pullSingle = () => {
    if (save.tickets < 1) {
      setMessage('求知券不足。推进时代或完成目标会补充求知券。');
      return;
    }
    setMessage('');
    playSealCrack();
    pull(1);
  };

  const finishHold = () => {
    if (!holdActive.current) return;
    holdActive.current = false;
    window.cancelAnimationFrame(holdFrame.current);
    setHoldProgress(0);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(28);
    }
    pullSingle();
  };

  const startHold = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (save.tickets < 1) {
      setMessage('求知券不足。推进时代或完成目标会补充求知券。');
      return;
    }
    event.preventDefault();
    holdActive.current = true;
    holdStart.current = performance.now();
    setMessage('');

    const tick = () => {
      if (!holdActive.current) return;
      const progress = Math.min(
        1,
        (performance.now() - holdStart.current) / HOLD_MS,
      );
      setHoldProgress(progress);
      if (progress >= 1) {
        finishHold();
      } else {
        holdFrame.current = window.requestAnimationFrame(tick);
      }
    };
    holdFrame.current = window.requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    if (!holdActive.current) return;
    holdActive.current = false;
    window.cancelAnimationFrame(holdFrame.current);
    setHoldProgress(0);
  };

  const handleTen = () => {
    if (save.tickets < 10) {
      setMessage(`求知券不足，十连还需要 ${10 - save.tickets} 张。`);
      return;
    }
    setMessage('');
    playPaper();
    pull(10);
  };

  const toggleSound = () => {
    setMuted(toggleSfxMuted());
  };

  return (
    <div className="gacha-room">
      <div
        key={portrait.id}
        className="gacha-room__portrait"
        style={{ backgroundImage: `url(${portrait.src})` }}
        aria-hidden="true"
      />
      <div className="gacha-room__veil" aria-hidden="true" />

      <div className="gacha-room__content">
        <header className="gacha-room__head">
          <div>
            <div className="eyebrow">ARCHIVE DRAW · 常驻卡池</div>
            <h1 className="gacha-room__title">综合文库</h1>
            <p className="gacha-room__sub">
              每一份档案都曾被时间压住。开封之后，才轮到你来决定它的位置。
            </p>
          </div>
          <div className="gacha-room__head-right">
            <span className="chip chip--gold">
              馆藏 {ownedCount} / {ALL_CARDS.length}
            </span>
            <button
              type="button"
              className="gacha-sound"
              onClick={toggleSound}
              aria-pressed={!muted}
            >
              音效 {muted ? '关' : '开'}
            </button>
          </div>
        </header>

        <div className="gacha-stage">
          <div className="gacha-stage__lede">
            <span className="gacha-stage__kicker mono">M2 · ERA 01 · 此刻的注视</span>
            <div className="gacha-stage__name">{portrait.name}</div>
            <div className="gacha-stage__meta">
              {portrait.years} · {portrait.field}
            </div>
            <p className="gacha-stage__line">「{portrait.line}」</p>
            <button
              type="button"
              className="gacha-stage__credit"
              onClick={() => setShowCredits(true)}
            >
              画像出处
            </button>
          </div>

          <div className="gacha-dock">
            <div className="gacha-dock__tickets">
              <span>求知券</span>
              <strong>{save.tickets}</strong>
            </div>

            <button
              type="button"
              className={`gacha-action gacha-action--one${
                holdProgress > 0 ? ' is-holding' : ''
              }`}
              onPointerDown={startHold}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              onPointerCancel={cancelHold}
              onContextMenu={(event) => event.preventDefault()}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  pullSingle();
                }
              }}
              aria-label="长按调阅一次档案"
            >
              <span
                className="gacha-action__fill"
                style={{ width: `${holdProgress * 100}%` }}
                aria-hidden="true"
              />
              <span className="gacha-action__label">调阅一次</span>
              <span className="gacha-action__cost">
                {holdProgress > 0 ? '继续按住' : '1 券 · 长按开封'}
              </span>
            </button>

            <button
              type="button"
              className="gacha-action gacha-action--ten"
              onClick={handleTen}
              disabled={save.tickets < 10}
            >
              <span className="gacha-action__label">调阅十次</span>
              <span className="gacha-action__cost">10 券 · 必含珍稀</span>
            </button>

            {message ? <p className="error-text">{message}</p> : null}
          </div>
        </div>

        <button
          type="button"
          className="gacha-pity-btn"
          onClick={() => setShowRates(true)}
        >
          <span className="gacha-pity-btn__label">保底与概率</span>
          <span className="gacha-pity-btn__meta">
            距传世 {untilLegendary} 抽
          </span>
        </button>
      </div>

      <div className="gacha-filmstrip">
        <div className="gacha-filmstrip__label">
          最近收录
          <span className="mono">
            {recent.length > 0 ? `${recent.length} 份` : '等待开封'}
          </span>
        </div>
        {recent.length === 0 ? (
          <p className="gacha-filmstrip__empty">
            调阅之后，档案会在这里排成一列。
          </p>
        ) : (
          <div className="gacha-filmstrip__track">
            {recent.map((result, index) => {
              const card = CARD_MAP.get(result.cardId);
              if (!card) return null;
              return (
                <div className="gacha-filmstrip__item" key={`${result.cardId}-${index}`}>
                  <CardFrame
                    card={card}
                    mini
                    adopted={Boolean(save.cards[result.cardId]?.adopted)}
                    onClick={() => setSelectedCard(result.cardId)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <RevealOverlay
        results={lastPull}
        gift={lastGift}
        onClose={clearPull}
        onInspect={setSelectedCard}
      />

      <CardDetailModal
        cardId={selectedCard}
        onClose={() => setSelectedCard(null)}
      />

      <Modal
        open={showRates}
        onClose={() => setShowRates(false)}
        title="概率与保底"
        footer={
          <button
            type="button"
            className="btn"
            onClick={() => setShowRates(false)}
          >
            知道了
          </button>
        }
      >
        <div className="gacha-pity">
          {pityBars.map((bar) => (
            <div className="gacha-pity__row" key={bar.key}>
              <div className="gacha-pity__head">
                <span>{bar.label}</span>
                <span className="mono">距 {bar.remain} 抽</span>
              </div>
              <div className="gacha-pity__track">
                <i
                  className={`gacha-pity__fill is-${bar.key}`}
                  style={{ width: `${bar.pct}%` }}
                />
              </div>
            </div>
          ))}
          <span className="gacha-pity__total">
            累计 {save.pity.totalPulls} 抽 · 调阅十次必含珍稀及以上 · 共鸣碎片{' '}
            {formatAmount(save.shards)}
          </span>
        </div>
        <div className="ornament-line" />
        <div className="rates-table">
          {RARITIES.map((rarity) => (
            <div className="node-drawer__row" key={rarity}>
              <span style={{ color: RARITY_META[rarity].color }}>
                {RARITY_META[rarity].name}
              </span>
              <span className="mono">
                {formatRate(RARITY_META[rarity].pullRate * 100)}%
              </span>
            </div>
          ))}
        </div>
        <div className="ornament-line" />
        <p className="hint-text">
          每 10 抽必出珍稀及以上；第 30 抽起传世概率逐抽 +2%，第 40 抽硬保；第
          90 抽起奠基概率逐抽 +0.2%，第 120 抽硬保。所有卡池共享保底计数。
        </p>
        <p className="hint-text">
          重复卡自动转化为共鸣碎片：常见 5 / 罕见 15 / 珍稀 50 / 传世 200 /
          奠基 1000。碎片与许愿池将在 M3 开放。
        </p>
      </Modal>

      <Modal
        open={showCredits}
        onClose={() => setShowCredits(false)}
        title="画像出处"
        footer={
          <button
            type="button"
            className="btn"
            onClick={() => setShowCredits(false)}
          >
            关闭
          </button>
        }
      >
        <p className="hint-text">
          画像取自 Wikimedia Commons 的历史公有领域图像，已压缩后随站点本地打包。
          点击名称可查看原始档案与授权信息。
        </p>
        <div className="credits-list">
          {PORTRAITS.map((item) => (
            <a
              className="credits-list__row"
              href={item.source}
              target="_blank"
              rel="noreferrer"
              key={item.id}
            >
              <span>{item.name}</span>
              <span className="credits-list__meta">
                {item.years} · {item.field}
              </span>
            </a>
          ))}
        </div>
      </Modal>
    </div>
  );
}
