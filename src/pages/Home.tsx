import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ALL_CARDS, CARD_MAP } from '../content/cards';
import { getEraById, getNextEra } from '../content/eras';
import { OBJECTIVES, canAdvanceEra } from '../game/progression';
import {
  CATEGORIES,
  CATEGORY_META,
  formatAmount,
  type Era,
} from '../game/types';
import {
  getCivilizationScore,
  getHallProduction,
  getHallSlots,
  getProduction,
} from '../game/economy';
import { getLitNodes } from '../game/techTree';
import { useGameStore } from '../game/store';
import { navigate } from '../hooks/useHashRoute';
import { SceneViewport } from '../components/Scene/SceneViewport';
import { PoiModal } from '../components/Scene/PoiModal';
import { CardDetailModal } from '../components/Card/CardDetailModal';
import { CardFrame } from '../components/Card/CardFrame';
import { EventModal } from '../components/Home/EventModal';
import { NotableModal } from '../components/Home/NotableModal';
import { Modal } from '../components/common/Modal';
import { getPendingEvents } from '../game/events';
import { getActiveNotable } from '../game/notables';

type EraTransition = {
  from: Era;
  to: Era;
  key: number;
};

const formatReward = (resources: { k: number; m: number; i: number }) =>
  `知识 ${formatAmount(resources.k)}/秒 · 材料 ${formatAmount(resources.m)}/秒 · 影响力 ${formatAmount(resources.i)}/秒`;

export function Home() {
  const save = useGameStore((state) => state.save);
  const reset = useGameStore((state) => state.reset);
  const claimObjective = useGameStore((state) => state.claimObjective);
  const advanceEra = useGameStore((state) => state.advanceEra);

  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [transition, setTransition] = useState<EraTransition | null>(null);
  const transitionTimers = useRef<number[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [selectedNotable, setSelectedNotable] = useState<string | null>(null);
  const [selectedPoi, setSelectedPoi] = useState<string | null>(null);
  const swipeRef = useRef<HTMLDivElement>(null);

  const era = getEraById(save.eraId);
  const nextEra = getNextEra(save.eraId);
  const canAdvance = canAdvanceEra(save);
  const claimedCount = OBJECTIVES.filter((objective) =>
    save.claimedObjectives.includes(objective.id),
  ).length;
  const claimableCount = OBJECTIVES.filter(
    (objective) =>
      !save.claimedObjectives.includes(objective.id) &&
      objective.isComplete(save),
  ).length;
  const ownedCards = Object.keys(save.cards);
  const pendingEvents = getPendingEvents(save);
  const activeNotable = getActiveNotable(save);
  const production = getProduction(save);
  const civilization = getCivilizationScore(save);
  const drawerCount =
    pendingEvents.length + (activeNotable ? 1 : 0) + claimableCount;

  useEffect(() => {
    return () => {
      transitionTimers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const goToPage = (index: number) => {
    const rail = swipeRef.current;
    if (!rail) return;
    const bounded = Math.max(0, Math.min(1, index));
    rail.scrollTo({ left: rail.clientWidth * bounded, behavior: 'smooth' });
    setPage(bounded);
  };

  const openEvent = (eventId: string) => {
    setDrawerOpen(false);
    setSelectedEvent(eventId);
  };

  const openNotable = (notableId: string) => {
    setDrawerOpen(false);
    setSelectedNotable(notableId);
  };

  const openLibrary = () => {
    setDrawerOpen(false);
    setShowLibrary(true);
  };

  const handleAdvance = () => {
    if (!nextEra || transition) return;
    const from = era;
    const to = nextEra;
    setDrawerOpen(false);
    if (!advanceEra()) return;
    setTransition({ from, to, key: Date.now() });

    transitionTimers.current.push(
      window.setTimeout(() => setTransition(null), 2400),
    );
  };

  return (
    <div className="home">
      <div
        className="home__swipe"
        ref={swipeRef}
        onScroll={(event) => {
          const width = event.currentTarget.clientWidth;
          if (width <= 0) return;
          const index = Math.round(event.currentTarget.scrollLeft / width);
          if (index !== page) setPage(Math.max(0, Math.min(1, index)));
        }}
      >
        <div className="home__page">
          <SceneViewport onSelectProp={setSelectedPoi} />
        </div>

        <div className="home__page">
          <section className="home-overview" aria-label="文明概览">
            <header className="home-overview__head">
              <span className="eyebrow">
                ERA {String(era.id).padStart(2, '0')} · {era.name}
              </span>
              <h1>{era.name}</h1>
              <p>{era.subtitle}</p>
            </header>

            <div className="home-overview__halls">
              {CATEGORIES.map((category) => {
                const meta = CATEGORY_META[category];
                const hall = save.halls[category];
                const produced = getHallProduction(save, category);
                const slots = getHallSlots(save, category);
                const used = Object.keys(save.cards).filter(
                  (id) => save.cards[id].adopted && CARD_MAP.get(id)?.category === category,
                ).length;

                return (
                  <div
                    key={category}
                    className="home-overview__hall"
                    style={{ '--hall-color': meta.color } as CSSProperties}
                  >
                    <div className="home-overview__hall-top">
                      <span className="eyebrow">{meta.hall}</span>
                      <span className="mono">Lv.{hall.level}</span>
                    </div>
                    <strong>{meta.name}</strong>
                    <span className="home-overview__hall-meta">
                      应用位 {used}/{slots}
                    </span>
                    <span className="home-overview__hall-meta">
                      {formatReward(produced)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="home-overview__stats">
              <div>
                <span>文明度</span>
                <strong>{Math.round(civilization.percent)}%</strong>
              </div>
              <div>
                <span>馆藏</span>
                <strong>
                  {ownedCards.length}/{ALL_CARDS.length}
                </strong>
              </div>
              <div>
                <span>已点亮节点</span>
                <strong>{getLitNodes(save).length}</strong>
              </div>
              <div>
                <span>累计调阅</span>
                <strong>{save.pity.totalPulls}</strong>
              </div>
            </div>

            <p className="home-overview__hint">
              当前总产出：{formatReward(production.total)} · 向左滑动回到文明视窗
            </p>
          </section>
        </div>
      </div>

      <div className="home__pager" aria-hidden="true">
        {[0, 1].map((index) => (
          <button
            key={index}
            type="button"
            className={`home__pager-dot${page === index ? ' is-active' : ''}`}
            aria-label={index === 0 ? '文明视窗' : '文明概览'}
            onClick={() => goToPage(index)}
          />
        ))}
      </div>

      <button
        type="button"
        className="home__drawer-trigger"
        onClick={() => setDrawerOpen(true)}
        aria-label="展开文明事务"
      >
        <span className="home__drawer-trigger-label">文明事务</span>
        {drawerCount > 0 ? (
          <span className="home__drawer-trigger-badge">{drawerCount}</span>
        ) : null}
        <span className="home__drawer-trigger-arrow" aria-hidden="true">
          ‹
        </span>
      </button>

      {drawerOpen ? (
        <div className="home-drawer" role="dialog" aria-modal="true" aria-label="文明事务">
          <button
            type="button"
            className="home-drawer__backdrop"
            aria-label="关闭文明事务"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="home-drawer__panel">
            <header className="home-drawer__head">
              <div>
                <span className="eyebrow">
                  ERA {String(save.eraId).padStart(2, '0')} · {era.name}
                </span>
                <h2>文明事务</h2>
                <p>目标、时代抉择、名人来访与卡库，都放在这里。</p>
              </div>
              <button
                type="button"
                className="home-drawer__close"
                onClick={() => setDrawerOpen(false)}
              >
                关闭
              </button>
            </header>

            <div className="home-drawer__grid">
              {pendingEvents.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  className="home-card home-card--event"
                  onClick={() => openEvent(event.id)}
                >
                  <span className="home-card__kicker">
                    时代抉择 · {event.kicker}
                  </span>
                  <strong className="home-card__title">{event.title}</strong>
                  <span className="home-card__desc">{event.desc}</span>
                  <span className="home-card__cta">查看选项 →</span>
                </button>
              ))}

              {activeNotable ? (
                <button
                  type="button"
                  className="home-card home-card--notable"
                  onClick={() => openNotable(activeNotable.id)}
                >
                  <span className="home-card__kicker">名人来访</span>
                  <strong className="home-card__title">
                    {activeNotable.name} · {activeNotable.epithet}
                  </strong>
                  <span className="home-card__desc">
                    有人正在营地停留，等你听完他的三幕故事。
                  </span>
                  <span className="home-card__cta">前往拜访 →</span>
                </button>
              ) : null}

              {OBJECTIVES.map((objective, index) => {
                const claimed = save.claimedObjectives.includes(objective.id);
                const complete = objective.isComplete(save);
                return (
                  <article
                    key={objective.id}
                    className={`home-card objective-card${claimed ? ' is-claimed' : ''}${
                      complete && !claimed ? ' is-claimable' : ''
                    }`}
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
                            if (complete) {
                              claimObjective(objective.id);
                            } else {
                              setDrawerOpen(false);
                              navigate(objective.target);
                            }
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
                onClick={openLibrary}
              >
                <span className="home-card__kicker">
                  ERA {String(era.id).padStart(2, '0')} · {era.name}
                </span>
                <strong className="home-card__title">
                  卡库 · {ownedCards.length} 张
                </strong>
                <span className="home-card__desc">
                  已领取 {claimedCount}/{OBJECTIVES.length} 个目标 · 累计{' '}
                  {save.pity.totalPulls} 抽
                </span>
                <span className="home-card__cta">查看全部档案 →</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <EventModal
        eventId={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
      <NotableModal
        notableId={selectedNotable}
        onClose={() => setSelectedNotable(null)}
      />
      <PoiModal propId={selectedPoi} onClose={() => setSelectedPoi(null)} />

      <Modal
        open={showLibrary}
        onClose={() => setShowLibrary(false)}
        title="综合文库"
        footer={
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => setShowLibrary(false)}
          >
            关闭
          </button>
        }
      >
        <div className="library-head">
          <div>
            <span className="eyebrow">COLLECTION</span>
            <p className="hint-text">
              已收录 {ownedCards.length} / {ALL_CARDS.length} 张世俗档案。
              重复卡会转化为对应门类的残卷。
            </p>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => {
              if (window.confirm('确定要清空全部存档并重新开始吗？')) {
                reset();
                setShowLibrary(false);
              }
            }}
          >
            重置存档
          </button>
        </div>
        <div className="library-grid">
          {ALL_CARDS.filter((card) => save.cards[card.id] || card.era <= save.eraId).map(
            (card) => {
              const owned = save.cards[card.id];
              return (
                <CardFrame
                  key={card.id}
                  card={card}
                  owned={Boolean(owned)}
                  onClick={() => {
                    if (owned) {
                      setShowLibrary(false);
                      setSelectedCard(card.id);
                    }
                  }}
                />
              );
            },
          )}
        </div>
      </Modal>

      <CardDetailModal
        cardId={selectedCard}
        onClose={() => setSelectedCard(null)}
      />

      {transition ? (
        <div className="era-transition" key={transition.key} aria-live="polite">
          <div className="era-transition__inner">
            <span className="eyebrow">时代推进</span>
            <h2>{transition.to.name}</h2>
            <p>{transition.to.subtitle}</p>
            <span className="era-transition__line">
              {transition.from.name} → {transition.to.name}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
