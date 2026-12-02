import { useEffect, useState } from 'react';
import { POI_DEFINITIONS, getPoiDefinition } from '../../content/pois';
import { getLitNodes, getNodeById } from '../../game/techTree';
import {
  canGatherPoi,
  canInterpretPoi,
  getPoiGatherRemaining,
} from '../../game/pois';
import { useGameStore } from '../../game/store';
import { Modal } from '../common/Modal';

type Props = {
  propId: string | null;
  onClose: () => void;
};

function formatRemaining(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.ceil((total % 3600) / 60);
  if (hours > 0) return `${hours} 小时 ${minutes} 分`;
  return `${minutes} 分钟`;
}

export function PoiModal({ propId, onClose }: Props) {
  const save = useGameStore((state) => state.save);
  const investigatePoi = useGameStore((state) => state.investigatePoi);
  const interpretPoi = useGameStore((state) => state.interpretPoi);
  const gatherPoi = useGameStore((state) => state.gatherPoi);
  const [gathered, setGathered] = useState(0);

  useEffect(() => {
    setGathered(0);
  }, [propId]);

  const definition = propId ? getPoiDefinition(propId) : undefined;
  if (!definition) return null;

  const investigated = save.poi.investigated.includes(definition.propId);
  const interpreted = save.poi.interpreted.includes(definition.propId);
  const interpretReady = canInterpretPoi(save, definition);
  const gatherReady = canGatherPoi(save, definition.propId);
  const gatherRemaining = getPoiGatherRemaining(save, definition.propId);
  const node = definition.interpret.nodeId
    ? getNodeById(definition.interpret.nodeId)
    : undefined;
  const nodeLit = definition.interpret.nodeId
    ? getLitNodes(save).includes(definition.interpret.nodeId)
    : true;

  return (
    <Modal
      open
      onClose={onClose}
      title={definition.title}
      footer={
        <button type="button" className="btn btn--ghost btn--small" onClick={onClose}>
          关闭
        </button>
      }
    >
      <div className="poi-body">
        <span className="eyebrow">场景遗物 · {definition.era === 1 ? '蒙昧时代' : '未知'}</span>
        <p className="poi-observe">{definition.observe}</p>

        {!investigated ? (
          <div className="poi-step">
            <div className="poi-step__head">
              <strong>调查</strong>
              <span className="mono">消耗 {definition.investigate.cost} 知识</span>
            </div>
            <p>把表面的灰烬与泥土拨开，看看它被使用过的痕迹。</p>
            <button
              type="button"
              className="btn btn--gold btn--small"
              disabled={save.resources.k < definition.investigate.cost}
              onClick={() => investigatePoi(definition.propId)}
            >
              {save.resources.k < definition.investigate.cost
                ? '知识不足'
                : '开始调查'}
            </button>
          </div>
        ) : (
          <div className="poi-step">
            <div className="poi-step__head">
              <strong>调查记录</strong>
              <span className="poi-done">已完成</span>
            </div>
            <p>{definition.investigate.text}</p>
          </div>
        )}

        {investigated ? (
          <div className="poi-step">
            <div className="poi-step__head">
              <strong>解读</strong>
              {interpreted ? (
                <span className="poi-done">已解读</span>
              ) : node ? (
                <span className={`poi-node${nodeLit ? ' is-lit' : ''}`}>
                  {nodeLit ? '节点已点亮' : `需要：${node.name}`}
                </span>
              ) : null}
            </div>
            {interpreted ? (
              <p>{definition.interpret.text}</p>
            ) : (
              <>
                <p>
                  {node && !nodeLit
                    ? `这条线索需要「${node.name}」才能继续。`
                    : '把调查到的痕迹与已知的知识接起来。'}
                </p>
                <button
                  type="button"
                  className="btn btn--gold btn--small"
                  disabled={!interpretReady}
                  onClick={() => interpretPoi(definition.propId)}
                >
                  解读这处遗物
                </button>
              </>
            )}
          </div>
        ) : null}

        {interpreted ? (
          <div className="poi-gather">
            <div>
              <strong>拾遗</strong>
              <p>每次可拾得 5 枚共鸣碎片。</p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--small"
              disabled={!gatherReady}
              onClick={() => setGathered(gatherPoi(definition.propId))}
            >
              {gatherReady ? '拾取碎片' : `冷却 ${formatRemaining(gatherRemaining)}`}
            </button>
          </div>
        ) : null}

        {gathered > 0 ? (
          <p className="hint-text">已拾得 {gathered} 枚共鸣碎片。</p>
        ) : null}

        <span className="hint-text">
          已解读 {save.poi.interpreted.length} / {POI_DEFINITIONS.length} 处场景遗物。
        </span>
      </div>
    </Modal>
  );
}
