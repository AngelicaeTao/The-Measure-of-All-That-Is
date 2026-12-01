import { useState } from 'react';
import { CARD_MAP } from '../content/cards';
import { CURRENT_ERA, NEXT_ERA_NAME } from '../content/eras';
import { getCivilizationScore } from '../game/economy';
import { getAvailableNodes } from '../game/techTree';
import { formatAmount, formatRate } from '../game/types';
import { useGameStore } from '../game/store';
import { useProduction } from '../hooks/useProduction';
import { navigate } from '../hooks/useHashRoute';
import { SceneViewport } from '../components/Scene/SceneViewport';
import { CardDetailModal } from '../components/Card/CardDetailModal';
import { CardFrame } from '../components/Card/CardFrame';
import { Modal } from '../components/common/Modal';

type Objective = {
  title: string;
  desc: string;
  target: 'gacha' | 'civilization' | 'tech';
};

export function Home() {
  const save = useGameStore((state) => state.save);
  const reset = useGameStore((state) => state.reset);
  const production = useProduction();
  const score = getCivilizationScore(save);
  const available = getAvailableNodes(save);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);

  const objectives: Objective[] = [];
  if (score.adoptedCount < 2) {
    objectives.push({
      title: '采用 2 张新技术',
      desc: '在「文明」页打开采用开关，让档案进入殿堂与场景。',
      target: 'civilization',
    });
  } else {
    objectives.push({
      title: available[0] ? `点亮「${available[0].name}」` : '补齐下一节点的档案',
      desc: available[0]
        ? '档案与资源已经齐备，去科技树点亮它。'
        : '继续抽卡，或调整采用组合以提升产出。',
      target: available[0] ? 'tech' : 'gacha',
    });
  }

  if (score.litNodes === 0) {
    objectives.push({
      title: '点亮「火种控制」',
      desc: '采用「火的使用」后，在科技树点亮第一个节点。',
      target: 'tech',
    });
  } else {
    objectives.push({
      title: '推进文明度',
      desc: `当前 ${Math.round(score.percent)}%，已点亮 ${score.litNodes} / ${CURRENT_ERA.nodeTarget} 个节点。`,
      target: score.litNodes >= CURRENT_ERA.nodeTarget ? 'gacha' : 'tech',
    });
  }

  const ownedCards = Object.keys(save.cards).flatMap((id) => {
    const card = CARD_MAP.get(id);
    return card ? [card] : [];
  });

  const handleReset = () => {
    if (window.confirm('确定要重置档案吗？所有卡牌、节点与存档都会被清空。')) {
      reset();
    }
  };

  return (
    <div className="page">
      <div className="page__inner home">
        <div className="page__head">
          <div>
            <div className="eyebrow">ERA 01 · 文明视窗</div>
            <h1 className="page__title">{CURRENT_ERA.name}</h1>
            <p className="page__sub">{CURRENT_ERA.intro}</p>
          </div>
          <span className="chip chip--seal">
            文明度 {Math.round(score.percent)}%
          </span>
        </div>

        <div className="home__top">
          <SceneViewport onSelectCard={setSelectedCard} />

          <div className="home__side">
            <section className="panel">
              <div className="panel__head">
                <h2 className="panel__title">当前目标</h2>
                <span className="panel__sub">
                  {score.adoptedCount} / 16 已采用
                </span>
              </div>
              {objectives.map((objective, index) => (
                <div className="objective" key={objective.title}>
                  <span className="objective__no">{index + 1}</span>
                  <div style={{ flex: 1 }}>
                    <div className="objective__title">{objective.title}</div>
                    <div className="objective__desc">{objective.desc}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    onClick={() => navigate(objective.target)}
                  >
                    前往
                  </button>
                </div>
              ))}
            </section>

            <section className="panel">
              <div className="panel__head">
                <h2 className="panel__title">快捷入口</h2>
                <span className="panel__sub">下一时代 · {NEXT_ERA_NAME}</span>
              </div>
              <div className="quick-grid">
                <button
                  type="button"
                  className="quick-link"
                  onClick={() => navigate('gacha')}
                >
                  <span>抽卡</span>
                  <span className="mono">{save.tickets} 券</span>
                </button>
                <button
                  type="button"
                  className="quick-link"
                  onClick={() => navigate('civilization')}
                >
                  <span>文明</span>
                  <span className="mono">{score.adoptedCount} 张</span>
                </button>
                <button
                  type="button"
                  className="quick-link"
                  onClick={() => navigate('tech')}
                >
                  <span>科技树</span>
                  <span className="mono">{score.litNodes}/6</span>
                </button>
                <button
                  type="button"
                  className="quick-link"
                  onClick={() => setShowLibrary(true)}
                >
                  <span>卡库</span>
                  <span className="mono">{ownedCards.length} 张</span>
                </button>
              </div>
            </section>

            <section className="panel">
              <div className="panel__head">
                <h2 className="panel__title">产出</h2>
                <span className="panel__sub">每秒</span>
              </div>
              <div className="home__rates">
                <span>知 +{formatRate(production.total.k)}</span>
                <span>材 +{formatRate(production.total.m)}</span>
                <span>望 +{formatRate(production.total.i)}</span>
              </div>
              <p className="hint-text">
                基础产出 {formatAmount(production.base.k)} 知识 / 秒；已采用卡牌{' '}
                {score.adoptedCount} 张。
              </p>
            </section>
          </div>
        </div>

        <div className="home__footer">
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={handleReset}
          >
            重置档案
          </button>
          <span className="mono">
            馆藏 {ownedCards.length} / 16 · 累计抽卡 {save.pity.totalPulls} · 碎片{' '}
            {formatAmount(save.shards)}
          </span>
        </div>
      </div>

      <CardDetailModal
        cardId={selectedCard}
        onClose={() => setSelectedCard(null)}
      />

      <Modal
        open={showLibrary}
        onClose={() => setShowLibrary(false)}
        title="我的卡库"
        wide
      >
        {ownedCards.length === 0 ? (
          <p className="hint-text">尚未收录任何档案。先去抽卡吧。</p>
        ) : (
          <div className="card-grid">
            {ownedCards.map((card) => (
              <CardFrame
                key={card.id}
                card={card}
                mini
                adopted={Boolean(save.cards[card.id]?.adopted)}
                onClick={() => {
                  setShowLibrary(false);
                  setSelectedCard(card.id);
                }}
              />
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
