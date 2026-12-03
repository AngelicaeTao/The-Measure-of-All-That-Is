import { createPortal } from 'react-dom';
import { ALL_CARDS } from '../content/cards';
import { getEraById } from '../content/eras';
import { RELICS } from '../content/relics';
import { ERA_CHOICES } from '../content/choices';
import type { SaveV1 } from '../game/types';

type Props = {
  save: SaveV1;
  onContinue: () => void;
  onChronicle: () => void;
};

export function EraCompletionModal({ save, onContinue, onChronicle }: Props) {
  const era = getEraById(save.eraId);
  const litNodes = Object.values(save.litNodesByEra).reduce(
    (total, nodes) => total + nodes.length,
    0,
  );
  const completedRelics = RELICS.filter(
    (relic) => (save.relicProgress[relic.id] ?? 0) >= 3,
  ).length;
  const adopted = Object.values(save.cards).filter((card) => card.adopted).length;

  return createPortal(
    <div className="ending" role="dialog" aria-modal="true" aria-label={`${era.name}编年完成`}> 
      <div className="ending__aura" aria-hidden="true" />
      <div className="ending__frame">
        <span className="ending__kicker">THE MEASURE OF ALL THAT IS · 编年告成</span>
        <div className="ending__seal" aria-hidden="true">成</div>
        <h2 className="ending__title">{era.name.replace('时代', '')}编年，已成书</h2>
        <p className="ending__subtitle">从第一堆篝火，到{era.subtitle}</p>
        <p className="ending__body">
          火让人围坐，道路让帝国相连，纸与文书把经验交给更远的未来。你点亮的不只是节点，也是人类把经验交给未来的方法。这一卷已经写毕，但档案馆仍会生长。
        </p>

        <div className="ending__stats">
          <div><strong>{Object.keys(save.cards).length}</strong><span>馆藏 / {ALL_CARDS.length}</span></div>
          <div><strong>{litNodes}</strong><span>点亮科技</span></div>
          <div><strong>{adopted}</strong><span>采用档案</span></div>
          <div><strong>{completedRelics}</strong><span>遗物完成 / {RELICS.length}</span></div>
          <div><strong>{Object.keys(save.eraChoices).length}</strong><span>时代抉择 / {ERA_CHOICES.length}</span></div>
          <div><strong>{save.chronicle.length}</strong><span>纪事留存</span></div>
        </div>

        <div className="ending__actions">
          <button type="button" className="btn btn--ghost" onClick={onChronicle}>
            翻阅文明纪事
          </button>
          <button type="button" className="btn btn--gold" onClick={onContinue}>
            继续经营
          </button>
        </div>
        <p className="ending__note">终章不会锁定存档：抽卡、精研、遗物与生产仍可继续。</p>
      </div>
    </div>,
    document.body,
  );
}
