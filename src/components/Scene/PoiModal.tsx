import { useEffect, useState } from 'react';
import { getPoiDefinition } from '../../content/pois';
import { getPropById } from '../../content/sceneProps';
import { getNodeById } from '../../game/techTree';
import { getLitNodes } from '../../game/techTree';
import {
  canGatherPoi,
  canInterpretPoi,
  getPoiGatherRemaining,
  isPoiInterpreted,
  isPoiInvestigated,
} from '../../game/pois';
import { useGameStore } from '../../game/store';
import { formatDuration } from '../../game/types';
import { Modal } from '../common/Modal';

type Props = {
  propId: string | null;
  onClose: () => void;
  onSelectCard: (cardId: string) => void;
};

export function PoiModal({ propId, onClose, onSelectCard }: Props) {
  const save = useGameStore((state) => state.save);
  const investigatePoi = useGameStore((state) => state.investigatePoi);
  const interpretPoi = useGameStore((state) => state.interpretPoi);
  const gatherPoi = useGameStore((state) => state.gatherPoi);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setMessage('');
  }, [propId]);

  const prop = propId ? getPropById(propId) : undefined;
  const definition = propId ? getPoiDefinition(propId) : undefined;
  if (!prop || !definition) return null;

  const investigated = isPoiInvestigated(save, prop.id);
  const interpreted = isPoiInterpreted(save, prop.id);
  const interpretable = canInterpretPoi(save, definition);
  const gatherable = canGatherPoi(save, prop.id);
  const gatherRemaining = getPoiGatherRemaining(save, prop.id);
  const requiredNode = definition.interpret.nodeId
    ? getNodeById(definition.interpret.nodeId)
    : undefined;
  const nodeLit = requiredNode
    ? getLitNodes(save).includes(requiredNode.id)
    : true;
  const sourceCardId = prop.sourceCards.find((id) => save.cards[id]);

  const handleInvestigate = () => {
    if (investigatePoi(prop.id)) {
      setMessage('调查完成，获得少量共鸣碎片。');
    } else {
      setMessage('知识不足，暂时无法继续调查。');
    }
  };

  const handleInterpret = () => {
    if (interpretPoi(prop.id)) {
      setMessage('解读完成，这段发现已写入《文明纪事》。');
    }
  };

  const handleGather = () => {
    const gained = gatherPoi(prop.id);
    if (gained > 0) setMessage(`拾遗获得 ${gained} 共鸣碎片。`);
  };

  return (
    <Modal open onClose={onClose} title={`${definition.title} · 遗物调查`}>
      <p className="poi-observe">{definition.observe}</p>

      <div className="poi-stage">
        <div className="poi-stage__head">
          <span className="poi-stage__label">调查</span>
          <span className="poi-stage__state">
            {investigated ? '已完成' : `消耗 ${definition.investigate.cost} 知识`}
          </span>
        </div>
        {investigated ? (
          <p className="poi-stage__text">{definition.investigate.text}</p>
        ) : (
          <button
            type="button"
            className="btn btn--gold btn--small"
            onClick={handleInvestigate}
            disabled={save.resources.k < definition.investigate.cost}
          >
            开始调查
          </button>
        )}
      </div>

      <div className={`poi-stage${investigated ? '' : ' is-locked'}`}>
        <div className="poi-stage__head">
          <span className="poi-stage__label">解读</span>
          <span className="poi-stage__state">
            {interpreted
              ? '已解读'
              : requiredNode
                ? `${requiredNode.name}${nodeLit ? ' · 已点亮' : ' · 未点亮'}`
                : '可直接解读'}
          </span>
        </div>
        {interpreted ? (
          <p className="poi-stage__text">{definition.interpret.text}</p>
        ) : (
          <button
            type="button"
            className="btn btn--seal btn--small"
            onClick={handleInterpret}
            disabled={!interpretable}
          >
            解读遗物
          </button>
        )}
      </div>

      {interpreted ? (
        <div className="poi-gather">
          <span>
            拾遗：每 6 小时可取回少量共鸣碎片
            {gatherRemaining > 0
              ? ` · ${formatDuration(gatherRemaining / 1000)} 后可取`
              : ''}
          </span>
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={handleGather}
            disabled={!gatherable}
          >
            {gatherable ? '拾遗' : '冷却中'}
          </button>
        </div>
      ) : null}

      {message ? <p className="success-text">{message}</p> : null}

      {sourceCardId ? (
        <button
          type="button"
          className="poi-source"
          onClick={() => {
            onSelectCard(sourceCardId);
            onClose();
          }}
        >
          查看来源档案 ›
        </button>
      ) : null}
    </Modal>
  );
}
