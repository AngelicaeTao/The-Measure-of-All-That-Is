import { createPortal } from 'react-dom';
import type { EraChoice, ChoiceOption } from '../../content/choices';

type Props = {
  choice: EraChoice;
  onResolve: (optionId: string) => void;
  onClose: () => void;
};

function effectSummary(option: ChoiceOption): string[] {
  const parts: string[] = [];
  const { effect } = option;
  if (effect.tickets) parts.push(`${effect.tickets} 求知券`);
  if (effect.shards) parts.push(`${effect.shards} 碎片`);
  const resources = effect.resources ?? {};
  if (resources.k) parts.push(`${resources.k} 知识`);
  if (resources.m) parts.push(`${resources.m} 材料`);
  if (resources.i) parts.push(`${resources.i} 影响力`);
  if (effect.bonus) {
    const label = { k: '知识', m: '材料', i: '影响力' }[effect.bonus.resource];
    parts.push(`${label}产出 +${Math.round(effect.bonus.pct * 100)}%`);
  }
  return parts;
}

export function EraChoiceModal({ choice, onResolve, onClose }: Props) {
  return createPortal(
    <div className="choice-modal" role="dialog" aria-modal="true" aria-label={choice.title}>
      <div className="choice-modal__veil" onClick={onClose} aria-hidden="true" />
      <div className="choice-modal__panel">
        <span className="choice-modal__kicker">ERA CHOICE · 时代抉择</span>
        <h2 className="choice-modal__title">{choice.title}</h2>
        <p className="choice-modal__prompt">{choice.prompt}</p>

        <div className="choice-modal__options">
          {choice.options.map((option) => (
            <button
              type="button"
              className="choice-option"
              key={option.id}
              onClick={() => onResolve(option.id)}
            >
              <span className="choice-option__title">{option.title}</span>
              <span className="choice-option__desc">{option.desc}</span>
              <span className="choice-option__effects">
                {effectSummary(option).map((text) => (
                  <span className="choice-option__effect" key={text}>
                    {text}
                  </span>
                ))}
              </span>
              <span className="choice-option__cta">选择此路 →</span>
            </button>
          ))}
        </div>

        <p className="choice-modal__note">
          抉择会被写进文明纪事，并永久影响此后的一段产出。
        </p>
      </div>
    </div>,
    document.body,
  );
}
