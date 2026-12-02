import { useEffect, useState } from 'react';
import { CARD_MAP } from '../../content/cards';
import { getNotable, type NotableEnding } from '../../content/notables';
import { getLitNodes, getNodeById } from '../../game/techTree';
import { isNotableOptionAvailable } from '../../game/notables';
import { useGameStore } from '../../game/store';
import { Modal } from '../common/Modal';

type Props = {
  notableId: string | null;
  onClose: () => void;
};

export function NotableModal({ notableId, onClose }: Props) {
  const save = useGameStore((state) => state.save);
  const advanceNotable = useGameStore((state) => state.advanceNotable);
  const [result, setResult] = useState<string | null>(null);
  const [ending, setEnding] = useState<NotableEnding | null>(null);

  useEffect(() => {
    setResult(null);
    setEnding(null);
  }, [notableId]);

  const notable = notableId ? getNotable(notableId) : undefined;
  if (!notable) return null;

  const beatIndex = save.notables.beatIndex;
  const beat = notable.beats[Math.min(beatIndex, notable.beats.length - 1)];
  const done = Boolean(result && ending);

  const handleChoose = (optionId: string) => {
    const outcome = advanceNotable(optionId);
    if (!outcome) return;
    setResult(outcome.result);
    setEnding(outcome.ending ?? null);
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={done ? '一位名人被记下' : `${notable.name} · ${notable.epithet}`}
      footer={
        result ? (
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => {
              if (ending) {
                onClose();
              } else {
                setResult(null);
              }
            }}
          >
            {ending ? '收起' : '继续'}
          </button>
        ) : undefined
      }
    >
      {done && ending ? (
        <div className="notable-ending">
          <span className="eyebrow">ENDING · {ending.title}</span>
          <h3>{notable.name}</h3>
          <p className="notable-ending__line">「{ending.line}」</p>
          <div className="notable-ending__trait">
            <span>永久文明特质</span>
            <strong>{ending.traitName}</strong>
          </div>
          <p className="notable-ending__result">{result}</p>
        </div>
      ) : result ? (
        <div className="event-result">
          <p>{result}</p>
          <span className="hint-text">继续对话，看看这个选择会把他带向哪里。</span>
        </div>
      ) : (
        <div className="notable-body">
          <p className="notable-intro">{notable.intro}</p>
          <div className="notable-dots" aria-hidden="true">
            {notable.beats.map((item, index) => (
              <span
                key={item.title}
                className={`notable-dot${index <= beatIndex ? ' is-active' : ''}`}
              />
            ))}
          </div>
          <span className="eyebrow">{beat.title}</span>
          <p className="notable-prompt">{beat.prompt}</p>
          <div className="event-options">
            {beat.options.map((option) => {
              const available = isNotableOptionAvailable(save, option);
              const missingCards = (option.requires?.cards ?? []).filter(
                (id) => !save.cards[id],
              );
              const missingNodes = (option.requires?.nodes ?? []).filter(
                (id) => !getLitNodes(save).includes(id),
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
                  {!available && (missingCards.length > 0 || missingNodes.length > 0) ? (
                    <span className="event-option__need">
                      需要：
                      {[
                        ...missingCards.map((id) => CARD_MAP.get(id)?.name ?? id),
                        ...missingNodes.map((id) => getNodeById(id)?.name ?? id),
                      ].join('、')}
                    </span>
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
