import { useEffect, useRef, useState } from 'react';
import { ALL_CARDS, CARD_MAP } from '../content/cards';
import { getEraById, getNextEra } from '../content/eras';
import { getPropById } from '../content/sceneProps';
import { getEraNotables } from '../content/notables';
import { getEraRelics } from '../content/relics';
import { getEraChoices, getPendingChoice } from '../content/choices';
import { canAdvanceEra, getObjectives, isFinalEraComplete } from '../game/progression';
import { SUPPLY_COOLDOWN_MS, formatAmount, type Era } from '../game/types';
import { useGameStore } from '../game/store';
import { navigate } from '../hooks/useHashRoute';
import { CivilizationMap } from '../components/Map/CivilizationMap';
import { EraCinematic } from '../components/Scene/EraCinematic';
import { EraChoiceModal } from '../components/Choice/EraChoiceModal';
import { EraCompletionModal } from '../components/EraCompletionModal';
import { CardDetailModal } from '../components/Card/CardDetailModal';
import { CardFrame } from '../components/Card/CardFrame';
import { Modal } from '../components/common/Modal';
import { playEraFanfare } from '../audio/eraFanfare';

function formatCooldown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  if (h > 0) return `${h} 小时 ${m} 分`;
  return `${m} 分`;
}

export function Home() {
  const save = useGameStore((state) => state.save);
  const reset = useGameStore((state) => state.reset);
  const claimObjective = useGameStore((state) => state.claimObjective);
  const advanceEra = useGameStore((state) => state.advanceEra);
  const claimSupply = useGameStore((state) => state.claimSupply);
  const investigateRelic = useGameStore((state) => state.investigateRelic);
  const meetNotable = useGameStore((state) => state.meetNotable);
  const resolveChoice = useGameStore((state) => state.resolveChoice);
  const acknowledgeEnding = useGameStore((state) => state.acknowledgeEnding);

  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [choiceOpen, setChoiceOpen] = useState(false);
  const [endingOpen, setEndingOpen] = useState(false);
  const [cinematic, setCinematic] = useState<{ from: Era; to: Era } | null>(null);
  const [toast, setToast] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const toastTimer = useRef<number | null>(null);

  const era = getEraById(save.eraId);
  const nextEra = getNextEra(era.id);
  const canAdvance = canAdvanceEra(save);
  const finalComplete = isFinalEraComplete(save);
  const objectives = getObjectives(era.id);
  const notable = getEraNotables(era.id).find(
    (item) => !save.notablesMet.includes(item.id),
  );
  const relics = getEraRelics(era.id);
  const eraChoices = getEraChoices(era.id);
  const pendingChoice = getPendingChoice(era.id, save.eraChoices);
  const investigated = relics.filter(
    (relic) => (save.relicProgress[relic.id] ?? 0) > 0,
  ).length;
  const claimableCount = objectives.filter(
    (objective) =>
      !save.claimedObjectives.includes(objective.id) &&
      objective.isComplete(save),
  ).length;
  const supplyReady = now - save.supplyAt >= SUPPLY_COOLDOWN_MS;
  const supplyWait = SUPPLY_COOLDOWN_MS - (now - save.supplyAt);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (pendingChoice) setChoiceOpen(true);
  }, [pendingChoice?.id, era.id]);

  useEffect(() => {
    if (
      finalComplete &&
      save.completedAt === 0 &&
      !cinematic &&
      !pendingChoice
    ) {
      setEndingOpen(true);
    }
  }, [finalComplete, save.completedAt, cinematic, pendingChoice]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = (text: string) => {
    setToast(text);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 4200);
  };

  const ownedCards = Object.keys(save.cards).flatMap((id) => {
    const card = CARD_MAP.get(id);
    return card ? [card] : [];
  });

  const handleAdvance = () => {
    if (!nextEra || !canAdvance || cinematic) return;
    playEraFanfare();
    setCinematic({ from: era, to: nextEra });
    setDrawerOpen(false);
    window.setTimeout(() => advanceEra(), 520);
  };

  const handleReset = () => {
    if (window.confirm('确定要重置档案吗？所有卡牌、节点与存档都会被清空。')) {
      reset();
      setShowLibrary(false);
    }
  };

  const handleInvestigate = (relicId: string) => {
    const outcome = investigateRelic(relicId);
    if (!outcome) {
      showToast('这处遗物已经被记录完毕，纪事里留有它的全文。');
      return;
    }
    const gains = [
      outcome.tickets > 0 ? `${outcome.tickets} 张求知券` : '',
      outcome.shards > 0 ? `${outcome.shards} 枚碎片` : '',
    ].filter(Boolean);
    showToast(
      `调查推进到第 ${outcome.stage} 阶段${gains.length > 0 ? ` · 获得${gains.join('、')}` : ''}`,
    );
  };

  const handleSelectProp = (propId: string) => {
    const prop = getPropById(propId);
    const cardId = prop?.sourceCards[0];
    if (cardId) setSelectedCard(cardId);
  };

  const handleSupply = () => {
    const granted = claimSupply();
    if (granted > 0) {
      showToast(`档案馆补给 ${granted} 张求知券，已入库。`);
    } else {
      showToast('补给尚未整理完毕，稍后再来。');
    }
  };

  const handleMeet = (id: string) => {
    if (meetNotable(id)) {
      showToast('来访者留下了一段话，也留下了一点心意。');
    }
  };

  const handleClaimObjective = (id: string) => {
    if (claimObjective(id)) showToast('奖励已领取，求知券已入库。');
  };

  const closeEnding = () => {
    acknowledgeEnding();
    setEndingOpen(false);
  };

  return (
    <div className="home">
      <div className="home__scene">
        <CivilizationMap
          canAdvance={canAdvance}
          onAdvance={handleAdvance}
          onSelectProp={handleSelectProp}
          onInvestigate={handleInvestigate}
        />
      </div>

      <div className="home__plaque">
        <span className="home__plaque-era mono">
          ERA {String(era.id).padStart(2, '0')}
        </span>
        <strong>{era.name}</strong>
        <span className="home__plaque-sub">{era.subtitle}</span>
      </div>

      <button
        type="button"
        className="drawer-trigger"
        onClick={() => setDrawerOpen(true)}
        aria-expanded={drawerOpen}
      >
        <span className="drawer-trigger__text">文明事务</span>
        {claimableCount > 0 ? (
          <span className="drawer-trigger__badge">{claimableCount}</span>
        ) : null}
      </button>

      {toast ? (
        <div className="home__toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}

      {drawerOpen ? (
        <div className="affairs" role="dialog" aria-modal="true" aria-label="文明事务">
          <div
            className="affairs__backdrop"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="affairs__panel">
            <header className="affairs__head">
              <div>
                <div className="eyebrow">CIVIL AFFAIRS · 文明事务</div>
                <h2 className="affairs__title">{era.name}</h2>
                <p className="affairs__sub">
                  {era.subtitle} · 遗物 {investigated} / {relics.length} · 累计{' '}
                  {save.pity.totalPulls} 抽
                </p>
              </div>
              <button
                type="button"
                className="modal__close"
                onClick={() => setDrawerOpen(false)}
                aria-label="关闭文明事务"
              >
                ×
              </button>
            </header>

            <div className="affairs__scroll">
              <section className="affairs__section">
                <div className="affairs__label">
                  时代目标
                  <span className="mono">
                    {claimableCount > 0 ? `${claimableCount} 可领` : ''}
                  </span>
                </div>
                {objectives.map((objective, index) => {
                  const claimed = save.claimedObjectives.includes(objective.id);
                  const complete = objective.isComplete(save);
                  return (
                    <div
                      className={`objective${claimed ? ' is-claimed' : ''}${
                        complete && !claimed ? ' is-claimable' : ''
                      }`}
                      key={objective.id}
                    >
                      <span className="objective__no">
                        {claimed ? '✓' : index + 1}
                      </span>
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
                            if (complete) handleClaimObjective(objective.id);
                            else if (objective.target === 'chronicle') {
                              navigate('chronicle');
                              setDrawerOpen(false);
                            } else if (objective.target === 'gacha' || objective.target === 'civilization' || objective.target === 'tech') {
                              navigate(objective.target);
                              setDrawerOpen(false);
                            }
                          }}
                        >
                          {complete ? `领 ${objective.reward} 券` : '前往'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </section>

              <section className="affairs__section">
                <div className="affairs__label">补给与纪事</div>
                <div className="affairs__row">
                  <div className="affairs__row-copy">
                    <strong>档案馆补给</strong>
                    <span>
                      {supplyReady
                        ? '每 8 小时可领取 30 张求知券'
                        : `${formatCooldown(supplyWait)}后可再次领取`}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--gold btn--small"
                    onClick={handleSupply}
                    disabled={!supplyReady}
                  >
                    领 30 券
                  </button>
                </div>
                <div className="affairs__row">
                  <div className="affairs__row-copy">
                    <strong>文明纪事</strong>
                    <span>{save.chronicle.length} 条记录 · 残卷 {save.scrolls}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    onClick={() => {
                      navigate('chronicle');
                      setDrawerOpen(false);
                    }}
                  >
                    翻阅
                  </button>
                </div>
              </section>

              <section className="affairs__section">
                <div className="affairs__label">时代抉择</div>
                {eraChoices.map((choice) => {
                  const chosen = choice.options.find(
                    (option) => option.id === save.eraChoices[choice.id],
                  );
                  return (
                    <div className="affairs__row" key={choice.id}>
                      <div className="affairs__row-copy">
                        <strong>{choice.title}</strong>
                        <span>
                          {chosen ? `已选：${chosen.title}` : '尚未做出抉择'}
                        </span>
                      </div>
                      {chosen ? (
                        <span className="chip chip--gold">已记录</span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--gold btn--small"
                          onClick={() => {
                            setDrawerOpen(false);
                            setChoiceOpen(true);
                          }}
                        >
                          前往抉择
                        </button>
                      )}
                    </div>
                  );
                })}
              </section>

              {notable ? (
                <section className="affairs__section">
                  <div className="affairs__label">名人来访</div>
                  <div className="notable">
                    <div className="notable__head">
                      <span className="notable__name">{notable.name}</span>
                      <span className="notable__title">{notable.title}</span>
                    </div>
                    <p className="notable__intro">{notable.intro}</p>
                    <p className="notable__line">「{notable.lines[0]}」</p>
                    <div className="notable__foot">
                      <span className="mono">
                        赠 {notable.reward.tickets} 券 · {notable.reward.shards} 碎片
                      </span>
                      <button
                        type="button"
                        className="btn btn--gold btn--small"
                        onClick={() => handleMeet(notable.id)}
                      >
                        交谈
                      </button>
                    </div>
                  </div>
                </section>
              ) : null}

              <section className="affairs__section">
                <div className="affairs__label">档案与设置</div>
                <div className="affairs__row">
                  <div className="affairs__row-copy">
                    <strong>我的卡库</strong>
                    <span>
                      馆藏 {ownedCards.length} / {ALL_CARDS.length} · 碎片{' '}
                      {formatAmount(save.shards)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    onClick={() => {
                      setDrawerOpen(false);
                      setShowLibrary(true);
                    }}
                  >
                    打开
                  </button>
                </div>
                <div className="affairs__row">
                  <div className="affairs__row-copy">
                    <strong>重置档案</strong>
                    <span>清空卡牌、节点与全部进度</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    onClick={handleReset}
                  >
                    重置
                  </button>
                </div>
              </section>

              {canAdvance && nextEra ? (
                <button
                  type="button"
                  className="affairs__advance"
                  onClick={handleAdvance}
                >
                  <span>时代目标已达成</span>
                  <strong>迈入{nextEra.name}</strong>
                  <span aria-hidden="true">→</span>
                </button>
              ) : finalComplete ? (
                <button
                  type="button"
                  className="affairs__advance"
                  onClick={() => setEndingOpen(true)}
                >
                  <span>文明编年已经写就</span>
                  <strong>查看时代终章</strong>
                  <span aria-hidden="true">→</span>
                </button>
              ) : (
                <p className="affairs__hint">
                  {nextEra
                    ? `点亮 ${era.nodeTarget} 个${era.name}节点后，可迈入${nextEra.name}。`
                    : `点亮 ${era.nodeTarget} 个${era.name}节点，即可完成这部文明编年。`}
                </p>
              )}
            </div>
          </aside>
        </div>
      ) : null}

      {cinematic ? (
        <EraCinematic
          from={cinematic.from}
          to={cinematic.to}
          onDone={() => setCinematic(null)}
        />
      ) : null}

      {finalComplete && endingOpen ? (
        <EraCompletionModal
          save={save}
          onContinue={closeEnding}
          onChronicle={() => {
            closeEnding();
            navigate('chronicle');
          }}
        />
      ) : null}

      {pendingChoice && choiceOpen ? (
        <EraChoiceModal
          choice={pendingChoice}
          onClose={() => setChoiceOpen(false)}
          onResolve={(optionId) => {
            if (resolveChoice(pendingChoice.id, optionId)) {
              showToast('抉择已记入文明纪事，并开始影响产出。');
            }
            setChoiceOpen(false);
          }}
        />
      ) : null}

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
