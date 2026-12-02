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
import {
  canSynthesizeCard,
  canUpgradeHall,
  getHallUpgradeCost,
  getSynthesisCandidates,
  SYNTH_SCROLL_COST,
  SYNTH_SHARD_COST,
} from '../game/growth';

export function Civilization() {
  const save = useGameStore((state) => state.save);
  const adoptOptimal = useGameStore((state) => state.adoptOptimal);
  const synthesizeCard = useGameStore((state) => state.synthesizeCard);
  const upgradeHall = useGameStore((state) => state.upgradeHall);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [openHall, setOpenHall] = useState<Category | null>(null);
  const [notice, setNotice] = useState('');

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

        <p className="hint-text">
          观测台外部只显示殿堂产量与占用槽位；采用、撤下与档案详情都在抽屉里完成。协同卡同时采用时额外 ×1.5。
        </p>

        <section className="growth">
          <div className="growth__col">
            <div className="growth__head">
              <div>
                <span className="eyebrow">SCROLL SYNTHESIS</span>
                <h2>残卷合档</h2>
              </div>
              <span className="hint-text">
                {SYNTH_SCROLL_COST} 残卷 + {SYNTH_SHARD_COST} 碎片
              </span>
            </div>
            <div className="growth__list">
              {CATEGORIES.map((category) => {
                const meta = CATEGORY_META[category];
                const candidates = getSynthesisCandidates(save, category);
                const ready = canSynthesizeCard(save, category);
                return (
                  <div key={category} className="growth__row" style={{ '--hall-color': meta.color } as CSSProperties}>
                    <div>
                      <strong>{meta.name}</strong>
                      <small>残卷 {save.scrolls[category]}/{SYNTH_SCROLL_COST} · 可合成 {candidates.length} 张</small>
                    </div>
                    <button
                      type="button"
                      className={`btn btn--small ${ready ? 'btn--gold' : 'btn--ghost'}`}
                      disabled={!ready}
                      onClick={() => {
                        const cardId = synthesizeCard(category);
                        setNotice(cardId ? '一份残卷被重新拼合，新的档案进入文库。' : '残卷或碎片不足。');
                      }}
                    >
                      合档
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="growth__col">
            <div className="growth__head">
              <div>
                <span className="eyebrow">OBSERVATORY EXPANSION</span>
                <h2>观测台扩建</h2>
              </div>
              <span className="hint-text">图纸来自每日委托</span>
            </div>
            <div className="growth__list">
              {CATEGORIES.map((category) => {
                const meta = CATEGORY_META[category];
                const level = save.halls[category].level;
                const cost = getHallUpgradeCost(level);
                const ready = canUpgradeHall(save, category);
                return (
                  <div key={category} className="growth__row" style={{ '--hall-color': meta.color } as CSSProperties}>
                    <div>
                      <strong>{meta.hall} · Lv.{level}</strong>
                      <small>
                        {level >= 5
                          ? '已达最高等级'
                          : `材料 ${formatAmount(cost.m)} · 影响力 ${formatAmount(cost.i)} · 图纸 ${cost.blueprints}`}
                      </small>
                    </div>
                    <button
                      type="button"
                      className={`btn btn--small ${ready ? 'btn--gold' : 'btn--ghost'}`}
                      disabled={!ready}
                      onClick={() => upgradeHall(category)}
                    >
                      {level >= 5 ? '已满级' : '扩建'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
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
    </div>
  );
}
