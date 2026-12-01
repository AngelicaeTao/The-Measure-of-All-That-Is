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
const RING_LENGTH = 2 * Math.PI * 54;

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

        <div className="gacha-room__body">
          <section className="archive-table">
            <div className="archive-table__folio">
              <div className="archive-table__folio-head">
                <span>万</span>
                <span className="mono">M2 · ERA 01</span>
              </div>
              <div className="archive-table__folio-title">散落的知识档案</div>
              <p className="archive-table__folio-line">
                火漆未破之前，没有人知道里面是哪一段人类经验。
              </p>
            </div>

            <button
              type="button"
              className={`wax-seal${holdProgress > 0 ? ' is-holding' : ''}`}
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
              aria-label="长按火漆，开封一张档案"
            >
              <svg className="wax-seal__ring" viewBox="0 0 120 120" aria-hidden="true">
                <circle className="wax-seal__track" cx="60" cy="60" r="54" />
                <circle
                  className="wax-seal__progress"
                  cx="60"
                  cy="60"
                  r="54"
                  strokeDasharray={RING_LENGTH}
                  strokeDashoffset={RING_LENGTH * (1 - holdProgress)}
                />
              </svg>
              <span className="wax-seal__core">藏</span>
              <span className="wax-seal__crack wax-seal__crack--a" aria-hidden="true" />
              <span className="wax-seal__crack wax-seal__crack--b" aria-hidden="true" />
              <span className="wax-seal__crack wax-seal__crack--c" aria-hidden="true" />
              <span className="wax-seal__hint">
                {holdProgress > 0 ? '继续按住' : '长按开封'}
              </span>
            </button>

            <div className="archive-table__copy">
              <div className="archive-table__cost">单抽 · 消耗 1 张求知券</div>
              <p>
                按住火漆约 1.2 秒，蜡封开裂后档案才会显影。稀有度越高，仪式越长。
              </p>
              {message ? <p className="error-text">{message}</p> : null}
            </div>
          </section>

          <aside className="gacha-side">
            <div className="gacha-side__tickets">
              <span className="gacha-side__tickets-label">求知券</span>
              <strong>{save.tickets}</strong>
            </div>

            <div className="gacha-side__pity">
              <span className="chip chip--seal">
                距传世 {pullsUntilLegendary(save.pity)} 抽
              </span>
              <span className="chip chip--gold">
                距奠基 {pullsUntilFoundational(save.pity)} 抽
              </span>
              <span className="chip">距珍稀 {pullsUntilEpic(save.pity)} 抽</span>
              <span className="chip">累计 {save.pity.totalPulls} 抽</span>
            </div>

            <button
              type="button"
              className="gacha-side__ten"
              onClick={handleTen}
              disabled={save.tickets < 10}
            >
              <span className="gacha-side__ten-main">拉开档案柜</span>
              <span className="gacha-side__ten-sub">
                十连 · 10 张求知券 · 必含珍稀及以上
              </span>
            </button>

            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={() => setShowRates(true)}
            >
              概率与保底说明
            </button>

            <p className="gacha-side__hint">
              新手首个十连必含传世或以上；若仍未获得「火的使用」，补赠一次。
            </p>
            <p className="gacha-side__shards">
              共鸣碎片 <span className="mono">{formatAmount(save.shards)}</span>
            </p>
          </aside>
        </div>

        <div className="gacha-portrait">
          <div className="gacha-portrait__caption">
            <span className="gacha-portrait__name">{portrait.name}</span>
            <span className="gacha-portrait__years">{portrait.years}</span>
            <span className="gacha-portrait__field">{portrait.field}</span>
          </div>
          <p className="gacha-portrait__line">「{portrait.line}」</p>
          <button
            type="button"
            className="gacha-portrait__credit"
            onClick={() => setShowCredits(true)}
          >
            画像出处
          </button>
        </div>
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
            还没有本次会话的记录。长按火漆或拉开档案柜后，档案会在这里排成一列。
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

      <RevealOverlay results={lastPull} gift={lastGift} onClose={clearPull} />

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
