import { useEffect, useState } from 'react';
import { CARD_MAP } from '../../content/cards';
import { getEvent } from '../../content/events';
import { getLitNodes, getNodeById } from '../../game/techTree';
import { isEventOptionAvailable } from '../../game/events';
import { useGameStore } from '../../game/store';
import { RESOURCE_META, type ResourceKey } from '../../game/types';
import { Modal } from '../common/Modal';

type Props = {
  eventId: string | null;
  onClose: () => void;
};

const RESOURCE_KEYS: ResourceKey[] = ['k', 'm', 'i'];

function effectSummary(
  resources: Partial<Record<ResourceKey, number>> | undefined,
  tickets: number | undefined,
  shards: number | undefined,
): string[] {
  const parts: string[] = [];
  for (const key of RESOURCE_KEYS) {
    const value = resources?.[key];
    if (!value) continue;
    parts.push(
      `${value > 0 ? '+' : ''}${Math.round(value)} ${RESOURCE_META[key].name}`,
    );
  }
  if (tickets) parts.push(`+${tickets} 求知券`);
  if (shards) parts.push(`+${shards} 共鸣碎片`);
  return parts;
}

export function EventModal({ eventId, onClose }: Props) {
  const save = useGameStore((state) => state.save);
  const resolveEvent = useGameStore((state) => state.resolveEvent);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    setResult(null);
  }, [eventId]);

  const event = eventId ? getEvent(eventId) : undefined;
  if (!event) return null;

  const handleChoose = (optionId: string) => {
    const text = resolveEvent(event.id, optionId);
    if (text) setResult(text);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={result ? '抉择之后' : `${event.title} · ${event.kicker}`}
      footer={
        result ? (
          <button type="button" className="btn btn--gold" onClick={onClose}>
            收起
          </button>
        ) : undefined
      }
    >
      {result ? (
        <div className="event-result">
          <p>{result}</p>
          <span className="hint-text">这段抉择已写入《文明纪事》。</span>
        </div>
      ) : (
        <div className="event-body">
          <p className="event-desc">{event.desc}</p>
          <div className="event-options">
            {event.options.map((option) => {
              const available = isEventOptionAvailable(save, option);
              const missingCards = (option.requires?.cards ?? []).filter(
                (id) => !save.cards[id],
              );
              const missingNodes = (option.requires?.nodes ?? []).filter(
                (id) => !getLitNodes(save).includes(id),
              );
              const effect = effectSummary(
                option.effect.resources,
                option.effect.tickets,
                option.effect.shards,
              );

              return (
                <button
                  key={option.id}
                  type="button"
                  className="event-option"
                  disabled={!available}
                  onClick={() => handleChoose(option.id)}
                >
                  <span className="event-option__head">
                    <span className="event-option__title">{option.label}</span>
                    {!available ? (
                      <span className="event-option__lock">未满足</span>
                    ) : null}
                  </span>
                  <span className="event-option__detail">{option.detail}</span>
                  {effect.length > 0 ? (
                    <span className="event-option__effect">
                      {effect.join(' · ')}
                    </span>
                  ) : null}
                  {!available && (missingCards.length > 0 || missingNodes.length > 0) ? (
                    <span className="event-option__need">
                      需要：
                      {[
                        ...missingCards.map((id) => CARD_MAP.get(id)?.name ?? id),
                        ...missingNodes.map((id) => getNodeById(id)?.name ?? id),
                      ].join('、')}
                    </span>
                  ) : null}
                  {!available &&
                  missingCards.length === 0 &&
                  missingNodes.length === 0 ? (
                    <span className="event-option__need">当前资源不足</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
}
