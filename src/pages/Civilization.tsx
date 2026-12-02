import { useState, type CSSProperties } from 'react';
import { ALL_CARDS } from '../content/cards';
import { COMMISSIONS, isCommissionClaimed } from '../content/commissions';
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

export function Civilization() {
  const save = useGameStore((state) => state.save);
  const adoptOptimal = useGameStore((state) => state.adoptOptimal);
  const claimCommission = useGameStore((state) => state.claimCommission);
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

        <section className="commission-board">
          <div className="commission-board__head">
            <div>
              <div className="eyebrow">COMMISSIONS · 四院委托</div>
              <h2 className="commission-board__title">今日的托付</h2>
            </div>
            <span className="mono">
              已完成{' '}
              {
                COMMISSIONS.filter(
                  (commission) =>
                    commission.isComplete(save) &&
                    isCommissionClaimed(save, commission.id),
                ).length
              }{' '}
              / {COMMISSIONS.length}
            </span>
          </div>

          <div className="commission-board__grid">
            {COMMISSIONS.map((commission) => {
              const meta = CATEGORY_META[commission.category];
              const complete = commission.isComplete(save);
              const claimed = isCommissionClaimed(save, commission.id);
              return (
                <div
                  className={`commission${claimed ? ' is-claimed' : ''}${
                    complete && !claimed ? ' is-ready' : ''
                  }`}
                  key={commission.id}
                  style={{ '--hall-color': meta.color } as CSSProperties}
                >
                  <div className="commission__head">
                    <span className="commission__hall">{meta.hall}</span>
                    <span className="commission__state">
                      {claimed ? '已交付' : complete ? '可交付' : '进行中'}
                    </span>
                  </div>
                  <div className="commission__title">{commission.title}</div>
                  <p className="commission__desc">{commission.desc}</p>
                  <div className="commission__foot">
                    <span className="mono">
                      {commission.reward.tickets} 券 · {commission.reward.shards} 碎片
                    </span>
                    <button
                      type="button"
                      className={`btn btn--small ${
                        complete && !claimed ? 'btn--gold' : 'btn--ghost'
                      }`}
                      disabled={!complete || claimed}
                      onClick={() => claimCommission(commission.id)}
                    >
                      {claimed ? '已领' : complete ? '领取' : '未完成'}
                    </button>
                  </div>
                </div>
              );
            })}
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
