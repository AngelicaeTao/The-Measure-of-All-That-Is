import { useEffect, useState } from 'react';
import { CARD_MAP } from '../../content/cards';
import {
  CARD_LEVEL_MULT,
  CARD_TYPE_LABEL,
  CATEGORY_META,
  MAX_CARD_LEVEL,
  RARITY_META,
  formatRate,
} from '../../game/types';
import { getHallSlots } from '../../game/economy';
import { useGameStore } from '../../game/store';
import { CardFrame } from './CardFrame';
import { Modal } from '../common/Modal';

type Props = {
  cardId: string | null;
  onClose: () => void;
};

function adoptVerb(type: keyof typeof CARD_TYPE_LABEL): string {
  if (type === 'artifact' || type === 'theory' || type === 'discovery') {
    return '启用';
  }
  if (type === 'figure') return '聘任';
  return '采纳';
}

export function CardDetailModal({ cardId, onClose }: Props) {
  const save = useGameStore((state) => state.save);
  const toggleAdopt = useGameStore((state) => state.toggleAdopt);
  const upgradeCard = useGameStore((state) => state.upgradeCard);
  const [error, setError] = useState('');

  const card = cardId ? CARD_MAP.get(cardId) : undefined;
  const owned = cardId ? save.cards[cardId] : undefined;

  useEffect(() => {
    setError('');
  }, [cardId]);

  if (!card) return null;

  const category = CATEGORY_META[card.category];
  const rarity = RARITY_META[card.rarity];
  const adoptedCount = Object.entries(save.cards).filter(
    ([id, value]) =>
      value.adopted && CARD_MAP.get(id)?.category === card.category,
  ).length;
  const slots = getHallSlots(save, card.category);
  const synergies = (card.synergy ?? []).flatMap((id) => {
    const item = CARD_MAP.get(id);
    return item ? [item] : [];
  });

  const handleToggle = () => {
    const ok = toggleAdopt(card.id);
    if (!ok) {
      setError(`${category.hall}的应用位已满（${slots} / ${slots}），请先取消一张已采用的档案。`);
    } else {
      setError('');
    }
  };

  const upgradeCost = owned
    ? RARITY_META[card.rarity].upgradeShards * owned.level
    : 0;

  const handleUpgrade = () => {
    if (!owned) return;
    const ok = upgradeCard(card.id);
    setError(
      ok
        ? ''
        : owned.level >= MAX_CARD_LEVEL
          ? '这张档案已经精研到最高等级。'
          : `共鸣碎片不足，精研需要 ${upgradeCost} 枚碎片。`,
    );
  };

  return (
    <Modal open onClose={onClose} title="档案详情" wide>
      <div className="detail">
        <div className="detail__preview">
          <CardFrame card={card} adopted={Boolean(owned?.adopted)} />
        </div>
        <div className="detail__body">
          <div className="detail__heading">
            <span className="eyebrow">
              {category.name} · {card.discipline}
            </span>
            <span
              className="chip"
              style={{ borderColor: rarity.color, color: rarity.color }}
            >
              {rarity.name}
            </span>
          </div>
          <h2 className="detail__name">{card.name}</h2>
          <div className="detail__meta">
            {CARD_TYPE_LABEL[card.type]} · {card.year} · {card.region}
          </div>

          <p className="detail__desc">{card.desc}</p>

          {card.quote ? (
            <blockquote className="detail__quote">「{card.quote}」</blockquote>
          ) : null}

          {card.note ? (
            <p className="detail__note">按：{card.note}</p>
          ) : null}

          <div className="detail__grid">
            <div>
              <span className="detail__label">殿堂</span>
              <span>{category.hall}</span>
            </div>
            <div>
              <span className="detail__label">应用位</span>
              <span>
                {adoptedCount} / {slots}
              </span>
            </div>
            <div>
              <span className="detail__label">稀有度基准</span>
              <span>{formatRate(rarity.base)} 知识 / 秒</span>
            </div>
            <div>
              <span className="detail__label">重复转化</span>
              <span>+{rarity.shards} 共鸣碎片</span>
            </div>
            <div>
              <span className="detail__label">精研等级</span>
              <span>
                Lv.{owned?.level ?? 1}
                {owned && owned.level < MAX_CARD_LEVEL
                  ? ` · 产出 ×${CARD_LEVEL_MULT[owned.level]}`
                  : ' · 已满级'}
              </span>
            </div>
          </div>

          {synergies.length > 0 ? (
            <div className="detail__synergy">
              <span className="detail__label">协同</span>
              {synergies.map((item) => (
                <span key={item.id} className="chip chip--gold">
                  {item.name}
                </span>
              ))}
            </div>
          ) : null}

          {owned ? (
            <div className="detail__actions">
              <button
                type="button"
                className={`btn ${owned.adopted ? 'btn--ghost' : 'btn--seal'}`}
                onClick={handleToggle}
              >
                {owned.adopted ? '取消采用' : adoptVerb(card.type)}
              </button>
              <button
                type="button"
                className="btn btn--gold"
                onClick={handleUpgrade}
                disabled={owned.level >= MAX_CARD_LEVEL || save.shards < upgradeCost}
              >
                {owned.level >= MAX_CARD_LEVEL
                  ? '精研已满级'
                  : `精研 · ${upgradeCost} 碎片`}
              </button>
              <span className="detail__status">
                {owned.adopted
                  ? '已计入产出与文明视窗'
                  : '未采用：不产出，也不出现在场景中'}
              </span>
            </div>
          ) : (
            <div className="detail__status">尚未收录。可在抽卡中获得。</div>
          )}

          {error ? <p className="error-text">{error}</p> : null}
        </div>
      </div>
    </Modal>
  );
}
