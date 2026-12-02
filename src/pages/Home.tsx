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

  const era = getEraById(save.eraId);
  const nextEra = getNextEra(era.id);
  const canAdvance = canAdvanceEra(save);
  const pendingEvents = getPendingEvents(save);
  const activeNotable = getActiveNotable(save);
  const claimedCount = OBJECTIVES.filter((objective) =>
    save.claimedObjectives.includes(objective.id),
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

      <div
        className="home__rail"
        aria-label="文明事务，可左右滑动"
        onWheel={(event) => {
          if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
            event.currentTarget.scrollLeft += event.deltaY;
          }
        }}
      >
        {pendingEvents.map((event) => (
          <button
            type="button"
            className="home-card home-card--event"
            key={event.id}
            onClick={() => setSelectedEvent(event.id)}
          >
            <span className="home-card__kicker">时代抉择 · {event.kicker}</span>
            <strong className="home-card__title">{event.title}</strong>
            <span className="home-card__desc">{event.desc}</span>
            <span className="home-card__cta">查看选项 →</span>
          </button>
        ))}

        {activeNotable ? (
          <button
            type="button"
            className="home-card home-card--notable"
            onClick={() => setSelectedNotable(activeNotable.id)}
          >
            <span className="home-card__kicker">名人来访</span>
            <strong className="home-card__title">
              {activeNotable.name} · {activeNotable.epithet}
            </strong>
            <span className="home-card__desc">有人正在营地停留，等你听完他的三幕故事。</span>
            <span className="home-card__cta">前往拜访 →</span>
          </button>
        ) : null}

        {OBJECTIVES.map((objective, index) => {
          const claimed = save.claimedObjectives.includes(objective.id);
          const complete = objective.isComplete(save);
          return (
            <article
              className={`home-card objective-card${claimed ? ' is-claimed' : ''}${
                complete && !claimed ? ' is-claimable' : ''
              }`}
              key={objective.id}
            >
              <span className="home-card__kicker">
                当前目标 · {index + 1}/{OBJECTIVES.length}
              </span>
              <h2 className="home-card__title">{objective.title}</h2>
              <p className="home-card__desc">{objective.desc}</p>
              <div className="home-card__foot">
                <span className="home-card__reward">
                  奖励 {objective.reward} 求知券
                </span>
                {claimed ? (
                  <span className="home-card__done">已领取</span>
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
                    {complete ? `领取 ${objective.reward} 券` : '前往'}
                  </button>
                )}
              </div>
            </article>
          );
        })}

        {canAdvance && nextEra ? (
          <button
            type="button"
            className="home-card home-card--era"
            onClick={handleAdvance}
            disabled={Boolean(transition)}
          >
            <span className="home-card__kicker">时代目标已达成</span>
            <strong className="home-card__title">迈入{nextEra.name}</strong>
            <span className="home-card__desc">{nextEra.subtitle}</span>
            <span className="home-card__cta">开启新时代 →</span>
          </button>
        ) : null}

        <button
          type="button"
          className="home-card home-card--library"
          onClick={() => setShowLibrary(true)}
        >
          <span className="home-card__kicker">
            ERA {String(era.id).padStart(2, '0')} · {era.name}
          </span>
          <strong className="home-card__title">卡库 · {ownedCards.length} 张</strong>
          <span className="home-card__desc">
            已领取 {claimedCount}/{OBJECTIVES.length} 个目标 · 累计 {save.pity.totalPulls} 抽
          </span>
          <span className="home-card__cta">查看全部档案 →</span>
        </button>
      </div>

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
