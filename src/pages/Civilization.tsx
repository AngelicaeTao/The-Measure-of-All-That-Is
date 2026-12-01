import { useState } from 'react';
import { CATEGORIES, formatAmount, formatRate } from '../game/types';
import { CARD_MAP } from '../content/cards';
import {
  getCivilizationScore,
  getProduction,
} from '../game/economy';
import { useGameStore } from '../game/store';
import { HallPanel } from '../components/Hall/HallPanel';
import { CardDetailModal } from '../components/Card/CardDetailModal';

export function Civilization() {
  const save = useGameStore((state) => state.save);
  const adoptOptimal = useGameStore((state) => state.adoptOptimal);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const production = getProduction(save);
  const score = getCivilizationScore(save);
  const adoptedRows = Object.entries(production.perCard)
    .map(([id, value]) => ({ card: CARD_MAP.get(id), value }))
    .filter((row) => Boolean(row.card))
    .sort(
      (a, b) =>
        b.value.k + b.value.m + b.value.i - (a.value.k + a.value.m + a.value.i),
    );

  return (
    <div className="page">
      <div className="page__inner">
        <div className="page__head">
          <div>
            <div className="eyebrow">CIVILIZATION · 四殿堂</div>
            <h1 className="page__title">文明经营</h1>
            <p className="page__sub">
              采用即进入对应殿堂；应用位有限，取舍就是策略。
            </p>
          </div>
          <span className="chip chip--seal">
            文明度 {Math.round(score.percent)}%
          </span>
        </div>

        <div className="civ-summary">
          <div className="stat">
            <div className="stat__label">已采用</div>
            <div className="stat__value">{score.adoptedCount}</div>
          </div>
          <div className="stat">
            <div className="stat__label">已点亮节点</div>
            <div className="stat__value">
              {score.litNodes} / 6
            </div>
          </div>
          <div className="stat">
            <div className="stat__label">知识 / 秒</div>
            <div className="stat__value">{formatRate(production.total.k)}</div>
          </div>
          <div className="stat">
            <div className="stat__label">材料 / 秒</div>
            <div className="stat__value">{formatRate(production.total.m)}</div>
          </div>
        </div>

        <section className="panel" style={{ marginBottom: 14 }}>
          <div className="panel__head">
            <h2 className="panel__title">排布</h2>
            <button
              type="button"
              className="btn btn--seal btn--small"
              onClick={() => {
                adoptOptimal();
                setNotice('已按当前收益重新排布采用组合。');
              }}
            >
              一键最优
            </button>
          </div>
          <p className="hint-text">
            一键最优会穷举当前卡库的采用组合，优先选择总产出最高的方案。协同卡同时采用时额外 ×1.5。
          </p>
          {notice ? <p className="success-text">{notice}</p> : null}
        </section>

        <div className="halls">
          {CATEGORIES.map((category) => (
            <HallPanel
              key={category}
              category={category}
              onSelectCard={setSelectedCard}
            />
          ))}
        </div>

        <section className="panel" style={{ marginTop: 14 }}>
          <div className="panel__head">
            <h2 className="panel__title">产出明细</h2>
            <span className="panel__sub">
              影响力 {formatRate(production.total.i)} / 秒 · 基础产出已计入
            </span>
          </div>
          {adoptedRows.length === 0 ? (
            <p className="hint-text">
              还没有已采用的档案。采用一张卡后，这里会出现它的每秒产出。
            </p>
          ) : (
            <div className="production-list">
              {adoptedRows.map(({ card, value }) => (
                <div className="production-row" key={card!.id}>
                  <span className="production-row__name">{card!.name}</span>
                  <span>知 {formatAmount(value.k)}</span>
                  <span>材 {formatAmount(value.m)}</span>
                  <span>望 {formatAmount(value.i)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <CardDetailModal
        cardId={selectedCard}
        onClose={() => setSelectedCard(null)}
      />
    </div>
  );
}
