import { useState, type CSSProperties } from 'react';
import { ALL_CARDS } from '../content/cards';
import { getEraNodes } from '../game/techTree';
import {
  CATEGORIES,
  CATEGORY_META,
  formatAmount,
  formatRate,
  type Category,
} from '../game/types';
import {
  getCivilizationScore,
  getHallProduction,
  getHallSlots,
  getProduction,
} from '../game/economy';
import { useGameStore } from '../game/store';
import { HallInstrument } from '../components/Hall/HallInstrument';
import { HallDrawer } from '../components/Hall/HallDrawer';
import { CardDetailModal } from '../components/Card/CardDetailModal';
import { CardFrame } from '../components/Card/CardFrame';
import { Modal } from '../components/common/Modal';
import { CARD_MAP } from '../content/cards';
import {
  canSynthesizeCard,
  getSynthesisCandidates,
  SYNTH_SCROLL_COST,
  SYNTH_SHARD_COST,
} from '../game/growth';

export function Civilization() {
  const save = useGameStore((state) => state.save);
  const adoptOptimal = useGameStore((state) => state.adoptOptimal);
  const synthesizeCard = useGameStore((state) => state.synthesizeCard);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [openHall, setOpenHall] = useState<Category | null>(null);
  const [notice, setNotice] = useState('');
  const [synthesizedCard, setSynthesizedCard] = useState<string | null>(null);

  const score = getCivilizationScore(save);
  const eraNodes = getEraNodes(save.eraId);
  const knowledgeRate = getProduction(save).total.k;

  const handleOptimal = () => {
    adoptOptimal();
    setNotice('已按当前收益重新排布四座观测台的采用组合。');
    window.setTimeout(() => setNotice(''), 3600);
  };

  return (
    <div className="page">
      <div className="page__inner">
        <div className="page__head">
          <div>
            <div className="eyebrow">CIVILIZATION · 四殿堂</div>
            <h1 className="page__title">文明经营</h1>
            <p className="page__sub">
              四座观测台各自收纳一个门类。点开观测台，决定哪些技术进入殿堂。
            </p>
          </div>
          <div className="page__head-actions">
            <span className="chip chip--seal">
              文明度 {Math.round(score.percent)}%
            </span>
            <button
              type="button"
              className="btn btn--gold btn--small"
              onClick={handleOptimal}
            >
              一键最优
            </button>
          </div>
        </div>

        <div className="civ-toolbar">
          <span className="civ-toolbar__item">
            已采用 <strong>{score.adoptedCount}</strong> / {ALL_CARDS.length}
          </span>
          {eraNodes.length > 0 ? (
            <span className="civ-toolbar__item">
              已点亮 <strong>{score.litNodes}</strong> / {eraNodes.length}
            </span>
          ) : (
            <span className="civ-toolbar__item">
              时代阶段 <strong>已开启</strong>
            </span>
          )}
          <span className="civ-toolbar__item">
            知识产出 <strong>{formatRate(knowledgeRate)}</strong> / 秒
          </span>
          <span className="civ-toolbar__hint">点击观测台配置采用</span>
        </div>

        {notice ? <p className="success-text">{notice}</p> : null}

        <div className="observatory">
          {CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category];
            const slots = getHallSlots(save, category);
            const owned = ALL_CARDS.filter(
              (card) => card.category === category && save.cards[card.id],
            );
            const adoptedCount = owned.filter(
              (card) => save.cards[card.id]?.adopted,
            ).length;
            const production = getHallProduction(save, category);

            return (
              <button
                key={category}
                type="button"
                className="observatory__hall"
                style={{ '--hall-color': meta.color } as CSSProperties}
                onClick={() => setOpenHall(category)}
              >
                <span className="observatory__glyph">
                  <HallInstrument category={category} color={meta.color} />
                </span>

                <span className="observatory__body">
                  <span className="observatory__top">
                    <span className="observatory__name">{meta.hall}</span>
                    <span className="observatory__level">
                      Lv.{save.halls[category].level}
                    </span>
                  </span>
                  <span className="observatory__meta">
                    {meta.name} · 应用位 {adoptedCount} / {slots}
                  </span>
                  <span className="observatory__pips" aria-hidden="true">
                    {Array.from({ length: slots }).map((_, index) => (
                      <span
                        key={index}
                        className={`observatory__pip${
                          index < adoptedCount ? ' is-filled' : ''
                        }`}
                      />
                    ))}
                  </span>
                  <span className="observatory__rates">
                    <span>知 {formatAmount(production.k)}/s</span>
                    <span>材 {formatAmount(production.m)}/s</span>
                    <span>望 {formatAmount(production.i)}/s</span>
                  </span>
                  <span className="observatory__enter">
                    进入观测台 <span aria-hidden="true">›</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <section className="growth-panel">
          <header className="growth-panel__head">
            <div>
              <span className="eyebrow">RESONANCE · 共鸣精研</span>
              <h2>残卷合档</h2>
              <p>
                重复卡会转化为对应门类的残卷。集齐 {SYNTH_SCROLL_COST} 张残卷与{' '}
                {SYNTH_SHARD_COST} 枚共鸣碎片，可以定向合成一张尚未收录的档案。
              </p>
            </div>
            <span className="growth-panel__shards">
              共鸣碎片 <strong>{formatAmount(save.shards)}</strong>
            </span>
          </header>

          <div className="growth-panel__grid">
            {CATEGORIES.map((category) => {
              const meta = CATEGORY_META[category];
              const candidates = getSynthesisCandidates(save, category);
              const ready = canSynthesizeCard(save, category);

              return (
                <div
                  key={category}
                  className="growth-category"
                  style={{ '--hall-color': meta.color } as CSSProperties}
                >
                  <span className="eyebrow">{meta.hall}</span>
                  <strong>{meta.name}</strong>
                  <span className="growth-category__meta">
                    残卷 {save.scrolls[category]} / {SYNTH_SCROLL_COST}
                  </span>
                  <span className="growth-category__meta">
                    可合成 {candidates.length} 张
                  </span>
                  <button
                    type="button"
                    className="btn btn--gold btn--small"
                    disabled={!ready}
                    onClick={() => {
                      const cardId = synthesizeCard(category);
                      if (!cardId) {
                        setNotice('残卷或碎片不足，或该门类已没有可合成的档案。');
                        window.setTimeout(() => setNotice(''), 3600);
                        return;
                      }
                      setNotice('');
                      setSynthesizedCard(cardId);
                    }}
                  >
                    残卷合档
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <p className="hint-text">
          观测台外部只显示殿堂产量与占用槽位；采用、撤下与档案详情都在抽屉里完成。协同卡同时采用时额外 ×1.5。
        </p>
      </div>

      <HallDrawer
        category={openHall}
        onClose={() => setOpenHall(null)}
        onSelectCard={setSelectedCard}
      />

      <CardDetailModal
        cardId={selectedCard}
        onClose={() => setSelectedCard(null)}
      />

      <Modal
        open={Boolean(synthesizedCard)}
        onClose={() => setSynthesizedCard(null)}
        title="残卷合档"
        footer={
          <>
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={() => setSynthesizedCard(null)}
            >
              收下
            </button>
            <button
              type="button"
              className="btn btn--gold btn--small"
              onClick={() => {
                const cardId = synthesizedCard;
                setSynthesizedCard(null);
                if (cardId) setSelectedCard(cardId);
              }}
            >
              查看档案
            </button>
          </>
        }
      >
        {synthesizedCard && CARD_MAP.get(synthesizedCard) ? (
          <div className="synth-result">
            <p className="synth-result__lead">
              残卷重新装订，一张新档案进入馆藏。
            </p>
            <CardFrame
              card={CARD_MAP.get(synthesizedCard)!}
              style={{ width: 210, margin: '0 auto' }}
              onClick={() => {
                const cardId = synthesizedCard;
                setSynthesizedCard(null);
                if (cardId) setSelectedCard(cardId);
              }}
            />
            <p className="synth-result__meta">
              {CARD_MAP.get(synthesizedCard)!.discipline} ·{' '}
              {CARD_MAP.get(synthesizedCard)!.year}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
