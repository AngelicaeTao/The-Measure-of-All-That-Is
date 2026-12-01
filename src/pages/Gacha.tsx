import { useEffect, useState } from 'react';
import { ALL_CARDS, CARD_MAP } from '../content/cards';
import {
  RARITIES,
  RARITY_META,
  formatRate,
  type PullResult,
  type Rarity,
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

export function Gacha() {
  const save = useGameStore((state) => state.save);
  const pull = useGameStore((state) => state.pull);
  const lastPull = useGameStore((state) => state.lastPull);
  const lastGift = useGameStore((state) => state.lastGift);
  const clearPull = useGameStore((state) => state.clearPull);
  const [message, setMessage] = useState('');
  const [showRates, setShowRates] = useState(false);
  const [recent, setRecent] = useState<PullResult[]>([]);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  const ownedCount = Object.keys(save.cards).length;

  useEffect(() => {
    if (lastPull.length > 0) {
      setRecent(lastGift ? [...lastPull, lastGift] : lastPull);
    }
  }, [lastPull, lastGift]);

  const handlePull = (count: 1 | 10) => {
    if (save.tickets < count) {
      setMessage(`求知券不足，还需要 ${count - save.tickets} 张。`);
      return;
    }
    setMessage('');
    pull(count);
  };

  return (
    <div className="page">
      <div className="page__inner gacha">
        <div className="page__head">
          <div>
            <div className="eyebrow">ARCHIVE DRAW · 常驻卡池</div>
            <h1 className="page__title">综合文库</h1>
            <p className="page__sub">
              当前时代及以前时代的全部知识。M2 开放蒙昧时代 {ALL_CARDS.length} 张样张。
            </p>
          </div>
          <span className="chip chip--gold">馆藏 {ownedCount} / {ALL_CARDS.length}</span>
        </div>

        <section className="gacha__hero">
          <div className="gacha__title">抽取散落的知识档案</div>
          <p className="gacha__desc">
            每一次开封都要经过火漆、显影与登记。稀有度越高，仪式越慢；因为人类为它付出的时间更长。
          </p>

          <div className="gacha__pity">
            <span className="chip chip--seal">
              距传世 {pullsUntilLegendary(save.pity)} 抽
            </span>
            <span className="chip chip--gold">
              距奠基 {pullsUntilFoundational(save.pity)} 抽
            </span>
            <span className="chip">
              距珍稀 {pullsUntilEpic(save.pity)} 抽
            </span>
            <span className="chip">累计 {save.pity.totalPulls} 抽</span>
            <span className="chip">碎片 {save.shards}</span>
          </div>

          <div className="gacha__actions">
            <button
              type="button"
              className="pull-btn"
              onClick={() => handlePull(1)}
              disabled={save.tickets < 1}
            >
              <span className="pull-btn__label">单抽</span>
              <span className="pull-btn__cost">消耗 1 张求知券 · 完整开封仪式</span>
            </button>
            <button
              type="button"
              className="pull-btn pull-btn--ten"
              onClick={() => handlePull(10)}
              disabled={save.tickets < 10}
            >
              <span className="pull-btn__label">十连</span>
              <span className="pull-btn__cost">消耗 10 张求知券 · 必含珍稀及以上</span>
            </button>
          </div>

          <p className="hint-text">
            新手首个十连必含传世或以上；若仍未获得「火的使用」，补赠一次。
          </p>
          {message ? <p className="error-text">{message}</p> : null}

          <div className="gacha__rates">
            {RARITIES.map((rarity) => (
              <div className="rate" key={rarity}>
                <div
                  className="rate__name"
                  style={{ color: RARITY_META[rarity].color }}
                >
                  {RARITY_META[rarity].name}
                </div>
                <div className="rate__value">
                  {formatRate(RARITY_META[rarity].pullRate * 100)}%
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={() => setShowRates(true)}
            >
              概率与保底说明
            </button>
          </div>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">最近收录</h2>
            <span className="panel__sub">抽卡结果会先进入你的卡库</span>
          </div>
          {recent.length === 0 ? (
            <p className="hint-text">
              还没有本次会话的抽卡记录。单抽或十连后，档案会在这里登记。
            </p>
          ) : (
            <>
              <p className="hint-text">
                最近一次开封共 {recent.length} 份档案。采用后才会进入文明视窗。
              </p>
              <div className="card-grid" style={{ marginTop: 10 }}>
                {recent.map((result, index) => {
                  const card = CARD_MAP.get(result.cardId);
                  if (!card) return null;
                  return (
                    <CardFrame
                      key={`${result.cardId}-${index}`}
                      card={card}
                      mini
                      adopted={Boolean(save.cards[result.cardId]?.adopted)}
                      onClick={() => setSelectedCard(result.cardId)}
                    />
                  );
                })}
              </div>
            </>
          )}
        </section>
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
          {RARITIES.map((rarity: Rarity) => (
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
    </div>
  );
}
