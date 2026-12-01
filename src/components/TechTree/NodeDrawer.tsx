import { useEffect, useState } from 'react';
import { CARD_MAP } from '../../content/cards';
import { SCENE_PROP_MAP } from '../../content/sceneProps';
import { getLitNodes, getNodeById, getNodeStatus } from '../../game/techTree';
import { useGameStore } from '../../game/store';
import {
  CATEGORY_META,
  RESOURCE_META,
  formatAmount,
} from '../../game/types';
import { Modal } from '../common/Modal';

const KIND_LABEL = {
  base: '基础节点',
  key: '关键节点',
  synergy: '协同节点',
} as const;

const STATUS_LABEL = {
  lit: '已点亮',
  available: '可点亮',
  locked: '前置未启',
  'missing-cards': '缺少档案',
  insufficient: '资源不足',
} as const;

export function NodeDrawer({
  nodeId,
  onClose,
}: {
  nodeId: string | null;
  onClose: () => void;
}) {
  const save = useGameStore((state) => state.save);
  const lightNode = useGameStore((state) => state.lightNode);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
  }, [nodeId]);

  const node = nodeId ? getNodeById(nodeId) : undefined;
  if (!node) return null;

  const check = getNodeStatus(node, save);
  const requiredCards = (node.requires.cardIds ?? []).map((id) => ({
    id,
    name: CARD_MAP.get(id)?.name ?? id,
    owned: Boolean(save.cards[id]),
  }));
  const optionalCards = (node.requires.anyOf ?? []).map((id) => ({
    id,
    name: CARD_MAP.get(id)?.name ?? id,
    owned: Boolean(save.cards[id]),
  }));
  const requiredNodes = (node.requires.nodes ?? []).map((id) => {
    const required = getNodeById(id);
    return {
      id,
      name: required?.name ?? id,
      lit: getLitNodes(save, node.era).includes(id),
    };
  });
  const laneLabel =
    node.lane === 'cross'
      ? (node.crossLanes ?? [])
          .map((lane) => CATEGORY_META[lane].name)
          .join(' × ')
      : CATEGORY_META[node.lane].name;
  const prop = node.unlocksProp
    ? SCENE_PROP_MAP.get(node.unlocksProp)
    : undefined;

  const handleLight = () => {
    const ok = lightNode(node.id);
    if (ok) {
      onClose();
    } else {
      setError(
        check.status === 'locked'
          ? '前置节点尚未点亮，先沿科技树向上推进。'
          : '条件尚未满足：请先获得指定档案，并准备足够的资源。',
      );
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={node.name}
      footer={
        <button
          type="button"
          className="btn btn--seal"
          onClick={handleLight}
          disabled={check.status !== 'available'}
        >
          点亮节点
        </button>
      }
    >
      <div className="node-drawer">
        <div className="node-drawer__meta">
          <span className="chip">
            {laneLabel} · {KIND_LABEL[node.kind]}
          </span>
          <span className={`chip ${check.status === 'available' ? 'chip--gold' : ''}`}>
            {STATUS_LABEL[check.status]}
          </span>
        </div>

        <p className="node-drawer__desc">{node.desc}</p>

        <div className="node-drawer__req">
          {requiredNodes.map((required) => (
            <div
              key={required.id}
              className={`node-drawer__row ${required.lit ? 'is-ok' : 'is-bad'}`}
            >
              <span>前置 · {required.name}</span>
              <span>{required.lit ? '已点亮' : '未点亮'}</span>
            </div>
          ))}
          {requiredCards.map((card) => (
            <div
              key={card.id}
              className={`node-drawer__row ${card.owned ? 'is-ok' : 'is-bad'}`}
            >
              <span>档案 · {card.name}</span>
              <span>{card.owned ? '已收录' : '未收录'}</span>
            </div>
          ))}
          {optionalCards.length > 0 ? (
            <div className="node-drawer__row">
              <span>任一档案</span>
              <span>
                {optionalCards
                  .map((card) => `${card.name}${card.owned ? '（已收录）' : ''}`)
                  .join(' / ')}
              </span>
            </div>
          ) : null}
          <div
            className={`node-drawer__row ${save.resources.k >= node.requires.k ? 'is-ok' : 'is-bad'}`}
          >
            <span>知识 · {formatAmount(node.requires.k)}</span>
            <span>现有 {formatAmount(save.resources.k)}</span>
          </div>
          <div
            className={`node-drawer__row ${save.resources.m >= node.requires.m ? 'is-ok' : 'is-bad'}`}
          >
            <span>材料 · {formatAmount(node.requires.m)}</span>
            <span>现有 {formatAmount(save.resources.m)}</span>
          </div>
          <div className="node-drawer__row">
            <span>效果</span>
            <span>
              {check.status === 'lit' ? '已生效 · ' : '点亮后 · '}
              {RESOURCE_META[node.effect.resource].name} +
              {Math.round(node.effect.pct * 100)}%
            </span>
          </div>
          {prop ? (
            <div className="node-drawer__row">
              <span>场景</span>
              <span>{prop.name} · 升级外观</span>
            </div>
          ) : null}
        </div>

        {error ? <p className="error-text">{error}</p> : null}
      </div>
    </Modal>
  );
}
