import { useState } from 'react';
import { ERA1, getEraById, getNextEra } from '../content/eras';
import { getAvailableNodes, getEraNodes, getLitNodes } from '../game/techTree';
import { getNodeBonus, getProduction } from '../game/economy';
import { RESOURCE_META, formatRate } from '../game/types';
import { useGameStore } from '../game/store';
import { navigate } from '../hooks/useHashRoute';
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

  const era = getEraById(save.eraId);
  const nextEra = getNextEra(era.id);
  const nodes = getEraNodes(save.eraId);
  const available = getAvailableNodes(save);
  const bonus = getNodeBonus(save);
  const production = getProduction(save);
  const litNodes = nodes.filter((node) => getLitNodes(save).includes(node.id));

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
        <div className="page__head page__head--compact">
          <div>
            <div className="eyebrow">TECH TREE · {era.name}</div>
            <h1 className="page__title">科技树</h1>
            <p className="page__sub">
              {nodes.length > 0
                ? era.id === 1
                  ? `四条学科链收束到两个协同节点，点亮 ${era.nodeTarget} 个即可迈入${nextEra?.name ?? '下一时代'}。`
                  : nextEra
                    ? `点亮 ${era.nodeTarget} 个${era.name}节点，完成本时代并迈入${nextEra.name}；完成后仍可继续经营。`
                    : `点亮 ${era.nodeTarget} 个${era.name}节点，为这部文明编年收束；完成后仍可继续经营。`
                : era.intro}
            </p>
          </div>
          <span className="chip chip--seal">
            {nodes.length > 0
              ? `${litNodes.length} / ${nodes.length} 已点亮`
              : '当前阶段已完成'}
          </span>
        </div>

        {nodes.length > 0 ? (
          <>
            <div className="tech-status">
              <div className="tech-status__stats">
                <span className="tech-status__item">
                  可点亮 <strong>{available.length}</strong>
                </span>
                <span className="tech-status__item">
                  已点亮 <strong>{litNodes.length}</strong>
                </span>
                <span className="tech-status__item">
                  目标 <strong>{era.nodeTarget}</strong>
                </span>
                <span className="tech-status__item">
                  知识 <strong>{formatRate(production.total.k)}</strong>/s
                </span>
              </div>

              <span className="tech-status__sep" aria-hidden="true" />

              <div className="tech-status__bonuses">
                <span className="tech-status__bonus-label">加成</span>
                {(['k', 'm', 'i'] as const).map((key) => (
                  <span className="tech-status__rate" key={key}>
                    {RESOURCE_META[key].name}+{Math.round(bonus[key] * 100)}%
                  </span>
                ))}
                {litNodes.length === 0 ? (
                  <span className="tech-status__empty">尚未点亮</span>
                ) : (
                  litNodes.map((node) => (
                    <span className="chip chip--gold" key={node.id}>
                      {node.name} · {RESOURCE_META[node.effect.resource].name}+
                      {Math.round(node.effect.pct * 100)}%
                    </span>
                  ))
                )}
              </div>

              <button
                type="button"
                className="btn btn--gold btn--small tech-status__action"
                onClick={locateAvailable}
              >
                定位可点亮
              </button>
            </div>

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
          </>
        ) : (
          <section className="tech-era-complete">
            <span className="eyebrow">ERA {String(era.id).padStart(2, '0')} · 阶段完成</span>
            <h2>{era.name}已经开启</h2>
            <p>{era.intro}</p>
            <div className="tech-era-complete__archive">
              <span>蒙昧科技封存</span>
              <strong>{getLitNodes(save, ERA1.id).length} / {getEraNodes(ERA1.id).length}</strong>
            </div>
            <p>
              当前时代的科技已经全部归档。馆藏、碎片与既有科技记录均已保留，可继续回到文明视窗经营。
            </p>
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => navigate('home')}
            >
              返回文明视窗
            </button>
          </section>
        )}
      </div>

      <NodeDrawer
        nodeId={selectedNode}
        onClose={() => setSelectedNode(null)}
      />
    </div>
  );
}
