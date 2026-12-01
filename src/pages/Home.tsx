import { useState } from 'react';
import { ALL_CARDS, CARD_MAP } from '../content/cards';
import { CURRENT_ERA } from '../content/eras';
import { getCivilizationScore } from '../game/economy';
import { getAvailableNodes } from '../game/techTree';
import { formatAmount } from '../game/types';
import { useGameStore } from '../game/store';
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
  const score = getCivilizationScore(save);
  const available = getAvailableNodes(save);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [tasksOpen, setTasksOpen] = useState(
    () => !window.matchMedia('(max-width: 900px)').matches,
  );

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
      desc: `当前 ${Math.round(score.percent)}%，已点亮 ${score.litNodes} / 10 个节点（目标 ${CURRENT_ERA.nodeTarget}）。`,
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
      setShowLibrary(false);
    }
  };

  return (
    <div className="home">
      <div className="home__scene">
        <SceneViewport onSelectCard={setSelectedCard} />
      </div>

      <aside className={`task-scroll${tasksOpen ? '' : ' is-collapsed'}`}>
        <button
          type="button"
          className="task-scroll__tab"
          aria-expanded={tasksOpen}
          aria-controls="home-objectives"
          onClick={() => setTasksOpen((value) => !value)}
        >
          <span>当前目标</span>
          <span className="task-scroll__tab-right">
            <span className="mono">{objectives.length}</span>
            <span className="task-scroll__chev" aria-hidden="true" />
          </span>
        </button>

        {tasksOpen ? (
          <div className="task-scroll__body" id="home-objectives">
            <div className="task-scroll__head">
              <span className="eyebrow">
                ERA 01 · {CURRENT_ERA.name}
              </span>
              <span className="task-scroll__count">
                {score.adoptedCount} / {ALL_CARDS.length} 已采用
              </span>
            </div>

            {objectives.map((objective, index) => (
              <div className="objective" key={`${index}-${objective.title}`}>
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

            <div className="task-scroll__foot">
              <button
                type="button"
                className="task-scroll__link"
                onClick={() => setShowLibrary(true)}
              >
                卡库 · {ownedCards.length} 张
              </button>
              <span className="mono">累计 {save.pity.totalPulls} 抽</span>
            </div>
          </div>
        ) : null}
      </aside>

      <CardDetailModal
        cardId={selectedCard}
        onClose={() => setSelectedCard(null)}
      />

      <Modal
        open={showLibrary}
        onClose={() => setShowLibrary(false)}
        title="我的卡库"
        wide
        footer={
          <div className="library-foot">
            <span className="mono">
              馆藏 {ownedCards.length} / {ALL_CARDS.length} · 碎片{' '}
              {formatAmount(save.shards)}
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={handleReset}
            >
              重置档案
            </button>
          </div>
        }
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
