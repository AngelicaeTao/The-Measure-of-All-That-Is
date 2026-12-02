import { useEffect, useRef, useState } from 'react';
import { ALL_CARDS, CARD_MAP } from '../content/cards';
import { getEraById, getNextEra } from '../content/eras';
import { OBJECTIVES, canAdvanceEra } from '../game/progression';
import { formatAmount, type Era } from '../game/types';
import { useGameStore } from '../game/store';
import { navigate } from '../hooks/useHashRoute';
import { SceneViewport } from '../components/Scene/SceneViewport';
import { PoiModal } from '../components/Scene/PoiModal';
import { EventModal } from '../components/Home/EventModal';
import { NotableModal } from '../components/Home/NotableModal';
import { CardDetailModal } from '../components/Card/CardDetailModal';
import { CardFrame } from '../components/Card/CardFrame';
import { Modal } from '../components/common/Modal';
import { getPendingEvents } from '../game/events';
import { getActiveNotable } from '../game/notables';

type EraTransition = {
  from: Era;
  to: Era;
  phase: 'darken' | 'reveal';
};

export function Home() {
  const save = useGameStore((state) => state.save);
  const reset = useGameStore((state) => state.reset);
  const claimObjective = useGameStore((state) => state.claimObjective);
  const advanceEra = useGameStore((state) => state.advanceEra);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [selectedProp, setSelectedProp] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [selectedNotable, setSelectedNotable] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [transition, setTransition] = useState<EraTransition | null>(null);
  const transitionTimers = useRef<number[]>([]);
  const [tasksOpen, setTasksOpen] = useState(
    () => !window.matchMedia('(max-width: 900px)').matches,
  );

  const era = getEraById(save.eraId);
  const nextEra = getNextEra(era.id);
  const canAdvance = canAdvanceEra(save);
  const pendingEvents = getPendingEvents(save);
  const activeNotable = getActiveNotable(save);
  const claimedCount = OBJECTIVES.filter((objective) =>
    save.claimedObjectives.includes(objective.id),
  ).length;
  const claimableCount = OBJECTIVES.filter(
    (objective) =>
      !save.claimedObjectives.includes(objective.id) && objective.isComplete(save),
  ).length;

  useEffect(
    () => () => {
      transitionTimers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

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

  const handleAdvance = () => {
    if (!nextEra || !canAdvance || transition) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nextTransition = { from: era, to: nextEra };
    setTransition({ ...nextTransition, phase: 'darken' });

    const advanceTimer = window.setTimeout(
      () => {
        if (advanceEra()) {
          setTransition({ ...nextTransition, phase: 'reveal' });
        } else {
          setTransition(null);
        }
      },
      reducedMotion ? 0 : 650,
    );
    const finishTimer = window.setTimeout(
      () => setTransition(null),
      reducedMotion ? 900 : 2600,
    );
    transitionTimers.current = [advanceTimer, finishTimer];
  };

  return (
    <div className="home">
      <div className="home__scene">
        <SceneViewport onSelectProp={setSelectedProp} />
      </div>

      {pendingEvents.length > 0 ? (
        <button
          type="button"
          className="event-ribbon"
          onClick={() => setSelectedEvent(pendingEvents[0].id)}
        >
          <span className="event-ribbon__kicker">时代抉择</span>
          <span className="event-ribbon__title">{pendingEvents[0].title}</span>
          <span className="event-ribbon__meta">
            {pendingEvents.length} 个抉择待处理
          </span>
        </button>
      ) : null}

      {activeNotable ? (
        <button
          type="button"
          className="notable-ribbon"
          onClick={() => setSelectedNotable(activeNotable.id)}
        >
          <span className="notable-ribbon__seal">名</span>
          <span className="notable-ribbon__copy">
            <span className="notable-ribbon__name">
              {activeNotable.name} · {activeNotable.epithet}
            </span>
            <span className="notable-ribbon__meta">有人正在营地停留</span>
          </span>
          <span className="notable-ribbon__arrow" aria-hidden="true">→</span>
        </button>
      ) : null}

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
            <span className="mono">
              {claimableCount > 0
                ? `${claimableCount} 可领`
                : `${claimedCount}/${OBJECTIVES.length}`}
            </span>
            <span className="task-scroll__chev" aria-hidden="true" />
          </span>
        </button>

        {tasksOpen ? (
          <div className="task-scroll__body" id="home-objectives">
            <div className="task-scroll__head">
              <span className="eyebrow">
                ERA {String(era.id).padStart(2, '0')} · {era.name}
              </span>
              <span className="task-scroll__count">
                {claimedCount} / {OBJECTIVES.length} 已领取
              </span>
            </div>

            {OBJECTIVES.map((objective, index) => {
              const claimed = save.claimedObjectives.includes(objective.id);
              const complete = objective.isComplete(save);
              return (
                <div
                  className={`objective${claimed ? ' is-claimed' : ''}${
                    complete && !claimed ? ' is-claimable' : ''
                  }`}
                  key={objective.id}
                >
                  <span className="objective__no">{claimed ? '✓' : index + 1}</span>
                  <div className="objective__copy">
                    <div className="objective__title">{objective.title}</div>
                    <div className="objective__desc">
                      {objective.desc} · 奖励 {objective.reward} 求知券
                    </div>
                  </div>
                  {claimed ? (
                    <span className="objective__claimed">已领取</span>
                  ) : (
                    <button
                      type="button"
                      className={`btn btn--small ${
                        complete ? 'btn--gold' : 'btn--ghost'
                      }`}
                      onClick={() => {
                        if (complete) claimObjective(objective.id);
                        else navigate(objective.target);
                      }}
                    >
                      {complete ? `领 ${objective.reward} 券` : '前往'}
                    </button>
                  )}
                </div>
              );
            })}

            {era.isPreview ? (
              <div className="era-preview-note">
                <span className="eyebrow">阶段完成</span>
                <strong>{era.name}已经开启</strong>
                <p>青铜卡池与科技树将在后续阶段展开，馆藏、碎片和蒙昧科技记录均已保留。</p>
              </div>
            ) : null}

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

      {canAdvance && nextEra ? (
        <button
          type="button"
          className="era-advance"
          onClick={handleAdvance}
          disabled={Boolean(transition)}
        >
          <span>时代目标已达成</span>
          <strong>迈入{nextEra.name}</strong>
          <span className="era-advance__arrow" aria-hidden="true">→</span>
        </button>
      ) : null}

      {transition ? (
        <div
          className={`era-transition is-${transition.phase}`}
          role="status"
          aria-live="polite"
          aria-label={`从${transition.from.name}迈入${transition.to.name}`}
        >
          <div className="era-transition__shade" />
          <div className="era-transition__inscription">
            <span className="era-transition__kicker">
              文明更迭 · ERA {String(transition.to.id).padStart(2, '0')}
            </span>
            <span className="era-transition__rule" aria-hidden="true" />
            <h2>{transition.to.name}</h2>
            <p>{transition.to.subtitle}</p>
            <span className="era-transition__date">
              {transition.to.id === 2 ? '约公元前 3300 年' : ''}
            </span>
            <span className="era-transition__from">
              {transition.from.name}的星火，将在此延续
            </span>
          </div>
        </div>
      ) : null}

      <CardDetailModal
        cardId={selectedCard}
        onClose={() => setSelectedCard(null)}
      />

      <PoiModal
        propId={selectedProp}
        onClose={() => setSelectedProp(null)}
        onSelectCard={setSelectedCard}
      />

      <EventModal
        eventId={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />

      <NotableModal
        notableId={selectedNotable}
        onClose={() => setSelectedNotable(null)}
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
