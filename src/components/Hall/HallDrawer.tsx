import { useEffect, useState, type CSSProperties } from 'react';
import { ALL_CARDS } from '../../content/cards';
import {
  CATEGORY_META,
  formatAmount,
  type Category,
} from '../../game/types';
import { getHallProduction, getHallSlots, getHallUpgradeCost } from '../../game/economy';
import { useGameStore } from '../../game/store';
import { navigate } from '../../hooks/useHashRoute';
import { CardFrame } from '../Card/CardFrame';

type Props = {
  category: Category | null;
  onClose: () => void;
  onSelectCard: (cardId: string) => void;
};

export function HallDrawer({ category, onClose, onSelectCard }: Props) {
  const save = useGameStore((state) => state.save);
  const toggleAdopt = useGameStore((state) => state.toggleAdopt);
  const upgradeHall = useGameStore((state) => state.upgradeHall);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!category) return;
    setError('');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [category, onClose]);

  if (!category) return null;

  const meta = CATEGORY_META[category];
  const slots = getHallSlots(save, category);
  const owned = ALL_CARDS.filter(
    (card) => card.category === category && save.cards[card.id],
  );
  const adopted = owned.filter((card) => save.cards[card.id]?.adopted);
  const library = owned.filter((card) => !save.cards[card.id]?.adopted);
  const production = getHallProduction(save, category);

  const handleToggle = (cardId: string) => {
    const ok = toggleAdopt(cardId);
    if (!ok) {
      setError(`${meta.hall}的应用位已满（${slots} / ${slots}）。先撤下一张。`);
    } else {
      setError('');
    }
  };

  return (
    <>
      <div
        className="hall-drawer__backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="hall-drawer"
        style={{ '--hall-color': meta.color } as CSSProperties}
        role="dialog"
        aria-modal="true"
        aria-label={`${meta.hall}观测台`}
      >
        <header className="hall-drawer__head">
          <div>
            <div className="eyebrow">
              {meta.name} · 观测台
            </div>
            <h2 className="hall-drawer__title">{meta.hall}</h2>
            <p className="hall-drawer__sub">
              Lv.{save.halls[category].level} · 应用位 {adopted.length} / {slots}
            </p>
          </div>
          <button
            type="button"
            className="modal__close"
            onClick={onClose}
            aria-label="关闭"
          >
            ×
          </button>
        </header>

        <div className="hall-drawer__rates">
          <span>知识 {formatAmount(production.k)}/s</span>
          <span>材料 {formatAmount(production.m)}/s</span>
          <span>影响力 {formatAmount(production.i)}/s</span>
        </div>

        <div className="hall-drawer__upgrade">
          <div className="hall-drawer__upgrade-copy">
            <strong>扩建观测台</strong>
            <span>
              Lv.{save.halls[category].level}
              {save.halls[category].level < 5
                ? ` → Lv.${save.halls[category].level + 1} · 应用位 +1`
                : ' · 已达最高等级'}
            </span>
          </div>
          <button
            type="button"
            className="btn btn--gold btn--small"
            disabled={save.halls[category].level >= 5}
            onClick={() => {
              const ok = upgradeHall(category);
              setError(
                ok
                  ? ''
                  : '扩建失败：需要更多知识或材料，或已达最高等级。',
              );
            }}
          >
            {save.halls[category].level >= 5
              ? '已满级'
              : `消耗 ${formatAmount(
                  getHallUpgradeCost(save.halls[category].level).k,
                )} 知识 / ${formatAmount(
                  getHallUpgradeCost(save.halls[category].level).m,
                )} 材料`}
          </button>
        </div>

        <section className="hall-drawer__section">
          <div className="hall-drawer__label">应用位</div>
          <div className="hall-drawer__slots">
            {Array.from({ length: slots }).map((_, index) => {
              const card = adopted[index];
              if (!card) {
                return (
                  <div className="slot slot--empty" key={`empty-${index}`}>
                    +
                  </div>
                );
              }
              return (
                <div className="hall-drawer__slot" key={card.id}>
                  <CardFrame
                    card={card}
                    mini
                    adopted
                    onClick={() => onSelectCard(card.id)}
                  />
                  <button
                    type="button"
                    className="hall-drawer__action"
                    onClick={() => handleToggle(card.id)}
                  >
                    撤下
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="hall-drawer__section">
          <div className="hall-drawer__label">
            未采用档案 · {library.length}
          </div>
          {owned.length === 0 ? (
            <div className="hall-drawer__empty">
              <p className="hint-text">这一门类还没有收录任何档案。</p>
              <button
                type="button"
                className="btn btn--gold btn--small"
                onClick={() => {
                  onClose();
                  navigate('gacha');
                }}
              >
                去抽卡
              </button>
            </div>
          ) : library.length === 0 ? (
            <p className="hint-text">
              该门类已收录的档案都已采用。继续抽卡，或撤下一张腾出位置。
            </p>
          ) : (
            <div className="hall-drawer__library">
              {library.map((card) => (
                <div className="hall-drawer__library-card" key={card.id}>
                  <CardFrame
                    card={card}
                    mini
                    onClick={() => onSelectCard(card.id)}
                  />
                  <button
                    type="button"
                    className="hall-drawer__action is-on"
                    onClick={() => handleToggle(card.id)}
                  >
                    采用
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {error ? <p className="error-text">{error}</p> : null}
      </aside>
    </>
  );
}
