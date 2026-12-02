import type { CSSProperties } from 'react';
import type { Card } from '../../game/types';
import { CARD_TYPE_LABEL, CATEGORY_META, RARITY_META } from '../../game/types';
import { CardArt } from './CardArt';

type Props = {
  card: Card;
  mini?: boolean;
  adopted?: boolean;
  owned?: boolean;
  count?: number;
  level?: number;
  onClick?: () => void;
  style?: CSSProperties;
  showIndex?: boolean;
};

export function CardFrame({
  card,
  mini = false,
  adopted = false,
  owned = true,
  count,
  level,
  onClick,
  style,
  showIndex = true,
}: Props) {
  const category = CATEGORY_META[card.category];
  const rarity = RARITY_META[card.rarity];
  const className = [
    'card',
    `card--${card.rarity}`,
    mini ? 'card--mini' : '',
    adopted ? 'is-adopted' : '',
    owned ? '' : 'card--locked',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={onClick}
      aria-label={`${card.name}，${category.name}${CARD_TYPE_LABEL[card.type]}，${rarity.name}`}
    >
      <span className="card__corner card__corner--tl" />
      <span className="card__corner card__corner--tr" />
      <span className="card__corner card__corner--bl" />
      <span className="card__corner card__corner--br" />

      <span className="card__top">
        {showIndex && !mini ? (
          <span className="card__index">
            {category.glyph} · ERA {card.era}
          </span>
        ) : (
          <span />
        )}
        <span className="card__rarity">{rarity.name}</span>
      </span>
      {owned && (count || level) ? (
        <span className="card__badge">
          {level && level > 1 ? `Lv.${level}` : ''}
          {level && level > 1 && count && count > 1 ? ' · ' : ''}
          {count && count > 1 ? `×${count}` : ''}
        </span>
      ) : null}

      <span className="card__art" style={{ color: rarity.color }}>
        <CardArt art={card.art} />
      </span>

      <span className="card__name">{card.name}</span>
      {!mini ? (
        <span className="card__meta">
          {CARD_TYPE_LABEL[card.type]} · {card.discipline}
        </span>
      ) : null}

      {!mini ? (
        <span className="card__footer">
          <span>
            {card.year}
            <br />
            {card.region}
          </span>
          <span className="card__seal">{rarity.name.slice(0, 1)}</span>
        </span>
      ) : (
        <span className="card__seal card__seal--mini">
          {rarity.name.slice(0, 1)}
        </span>
      )}
    </button>
  );
}
