import { useState } from 'react';
import { CURRENT_ERA } from '../content/eras';
import { TECH_NODES } from '../content/nodes';
import { getAvailableNodes } from '../game/techTree';
import { getNodeBonus, getProduction } from '../game/economy';
import { RESOURCE_META, formatRate } from '../game/types';
import { useGameStore } from '../game/store';
import { TechTreeCanvas } from '../components/TechTree/TechTreeCanvas';
import { NodeDrawer } from '../components/TechTree/NodeDrawer';

const STATUS_LABEL: Record<string, string> = {
  lit: '已点亮',
  available: '可点亮',
  locked: '前置未启',
  'missing-cards': '缺档案',
  insufficient: '资源不足',
};

export function TechTree() {
  const save = useGameStore((state) => state.save);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const available = getAvailableNodes(save);
  const bonus = getNodeBonus(save);
  const production = getProduction(save);
  const litNodes = TECH_NODES.filter((node) => save.litNodes.includes(node.id));

  const locateAvailable = () => {
    if (available.length === 0) {
      setMessage('当前没有可点亮的节点：先收集档案、点亮前置，或积累资源。');
      return;
    }
    setMessage('');
    setSelectedNode(available[0].id);
  };

  return (
    <div className="page">
      <div className="page__inner">
        <div className="page__head">
          <div>
            <div className="eyebrow">TECH TREE · {CURRENT_ERA.name}</div>
            <h1 className="page__title">科技树</h1>
            <p className="page__sub">
              四条学科链收束到两个协同节点。点亮 {CURRENT_ERA.nodeTarget} 个即可推进时代。
            </p>
          </div>
          <span className="chip chip--seal">
            {save.litNodes.length} / {TECH_NODES.length} 已点亮
          </span>
        </div>

        <div className="civ-toolbar">
          <span className="civ-toolbar__item">
            可点亮 <strong>{available.length}</strong>
          </span>
          <span className="civ-toolbar__item">
            时代目标 <strong>{CURRENT_ERA.nodeTarget}</strong>
          </span>
          <span className="civ-toolbar__item">
            知识 <strong>{formatRate(production.total.k)}</strong> / 秒
          </span>
          <button
            type="button"
            className="btn btn--gold btn--small tech-toolbar__action"
            onClick={locateAvailable}
          >
            定位可点亮
          </button>
        </div>

        <section className="tech-bonus">
          <div className="tech-bonus__head">
            <span className="eyebrow">当前生效加成</span>
            <span className="mono">
              {litNodes.length} 个节点已并入产出
            </span>
          </div>
          <div className="tech-bonus__body">
            {(['k', 'm', 'i'] as const).map((key) => (
              <span className="tech-bonus__rate" key={key}>
                {RESOURCE_META[key].name}{' '}
                <strong>+{Math.round(bonus[key] * 100)}%</strong>
              </span>
            ))}
            <span className="tech-bonus__divider" aria-hidden="true" />
            {litNodes.length === 0 ? (
              <span className="tech-bonus__empty">尚未点亮节点</span>
            ) : (
              litNodes.map((node) => (
                <span className="chip chip--gold" key={node.id}>
                  {node.name} · {RESOURCE_META[node.effect.resource].name}+
                  {Math.round(node.effect.pct * 100)}%
                </span>
              ))
            )}
          </div>
        </section>

        {message ? <p className="error-text">{message}</p> : null}

        <TechTreeCanvas onSelectNode={setSelectedNode} />

        <div className="tech-legend">
          {(['lit', 'available', 'locked', 'missing-cards', 'insufficient'] as const).map(
            (status) => (
              <span className="tech-legend__item" key={status}>
                <span
                  className={`tech-legend__dot is-${status}`}
                  aria-hidden="true"
                />
                {STATUS_LABEL[status]}
              </span>
            ),
          )}
          <span className="tech-legend__hint">移动端可横向滑动查看完整树</span>
        </div>

        <p className="hint-text">
          已点亮节点会立即改变产出；协同节点需要两张指定档案，且两个前置节点都已点亮。
        </p>
      </div>

      <NodeDrawer
        nodeId={selectedNode}
        onClose={() => setSelectedNode(null)}
      />
    </div>
  );
}
