import { useState, type CSSProperties } from 'react';
import { ALL_CARDS } from '../../content/cards';
import {
  CATEGORY_META,
  formatAmount,
  type Category,
} from '../../game/types';
import {
  getHallProduction,
  getHallSlots,
} from '../../game/economy';
import { useGameStore } from '../../game/store';
import { CardFrame } from '../Card/CardFrame';

type Props = {
  category: Category;
  onSelectCard: (cardId: string) => void;
};

export function HallPanel({ category, onSelectCard }: Props) {
  const save = useGameStore((state) => state.save);
  const toggleAdopt = useGameStore((state) => state.toggleAdopt);
  const [error, setError] = useState('');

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
      setError(`${meta.hall}的应用位已满（${slots} / ${slots}）。`);
    } else {
      setError('');
    }
  };

  return (
    <section
      className="hall"
      style={{ '--hall-color': meta.color } as CSSProperties}
    >
      <div className="hall__head">
        <div>
          <div className="hall__name">{meta.hall}</div>
          <div className="hall__meta">
            {meta.name} · Lv.{save.halls[category].level} · 已采用{' '}
            {adopted.length} / {slots}
          </div>
        </div>
        <div className="hall__produce">
          <span>知 {formatAmount(production.k)}/s</span>
          <span>材 {formatAmount(production.m)}/s</span>
          <span>望 {formatAmount(production.i)}/s</span>
        </div>
      </div>

      <div className="hall__slots">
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
            <div className="slot" key={card.id}>
              <CardFrame
                card={card}
                mini
                adopted
                onClick={() => onSelectCard(card.id)}
              />
              <button
                type="button"
                className="slot__toggle"
                onClick={() => handleToggle(card.id)}
              >
                取消
              </button>
            </div>
          );
        })}
      </div>

      {library.length > 0 ? (
        <div className="hall__library">
          <div className="hall__library-title">
            卡库 · 未采用 {library.length}
          </div>
          <div className="library__grid">
            {library.map((card) => (
              <div className="library-card" key={card.id}>
                <CardFrame
                  card={card}
                  mini
                  onClick={() => onSelectCard(card.id)}
                />
                <button
                  type="button"
                  className="library-card__toggle"
                  onClick={() => handleToggle(card.id)}
                >
                  采用
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {error ? <p className="error-text">{error}</p> : null}
    </section>
  );
}
