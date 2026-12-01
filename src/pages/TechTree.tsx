import { useState } from 'react';
import { CATEGORIES, CATEGORY_META } from '../game/types';
import { TECH_NODES } from '../content/nodes';
import { getAvailableNodes, getNodeStatus } from '../game/techTree';
import { useGameStore } from '../game/store';
import { TechTreeCanvas } from '../components/TechTree/TechTreeCanvas';
import { NodeDrawer } from '../components/TechTree/NodeDrawer';

const STATUS_LABEL: Record<string, string> = {
  lit: '已点亮',
  available: '可点亮',
  'missing-cards': '缺少档案',
  insufficient: '资源不足',
};

export function TechTree() {
  const save = useGameStore((state) => state.save);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const available = getAvailableNodes(save);

  const locateAvailable = () => {
    if (available.length === 0) {
      setMessage('当前没有可点亮的节点：先收集所需档案，或积累资源。');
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
            <div className="eyebrow">TECH TREE · 蒙昧时代</div>
            <h1 className="page__title">科技树</h1>
            <p className="page__sub">
              点亮 6 个节点即可完成本时代。协同节点需要两个门类的档案。
            </p>
          </div>
          <span className="chip chip--seal">
            {save.litNodes.length} / 6 已点亮
          </span>
        </div>

        <section className="panel" style={{ marginBottom: 14 }}>
          <div className="panel__head">
            <h2 className="panel__title">推进</h2>
            <button
              type="button"
              className="btn btn--gold btn--small"
              onClick={locateAvailable}
            >
              定位可点亮
            </button>
          </div>
          <div className="gacha__pity">
            <span className="chip chip--gold">可点亮 {available.length}</span>
            <span className="chip">已点亮 {save.litNodes.length}</span>
            <span className="chip">
              文明度进度 {Math.round((save.litNodes.length / 6) * 100)}%
            </span>
          </div>
          {message ? <p className="error-text">{message}</p> : null}
        </section>

        <TechTreeCanvas onSelectNode={setSelectedNode} />

        <div className="tech-mobile">
          {[...CATEGORIES, 'cross' as const].map((lane) => {
            const nodes = TECH_NODES.filter((node) => node.lane === lane);
            if (nodes.length === 0) return null;
            const label =
              lane === 'cross'
                ? '协同节点'
                : `${CATEGORY_META[lane].glyph} ${CATEGORY_META[lane].name} · ${CATEGORY_META[lane].hall}`;
            return (
              <section className="tech-mobile__lane" key={lane}>
                <div className="tech-mobile__head">
                  <span>{label}</span>
                  <span className="mono">{nodes.length}</span>
                </div>
                {nodes.map((node) => {
                  const status = getNodeStatus(node, save).status;
                  return (
                    <button
                      type="button"
                      className="tech-mobile__node"
                      key={node.id}
                      onClick={() => setSelectedNode(node.id)}
                    >
                      <span
                        className={`tech-mobile__dot is-${status}`}
                        aria-hidden="true"
                      />
                      <span style={{ flex: 1 }}>
                        <span>{node.name}</span>
                        <span className="tech-mobile__status">
                          {STATUS_LABEL[status]}
                        </span>
                      </span>
                      <span className="mono">›</span>
                    </button>
                  );
                })}
              </section>
            );
          })}
        </div>

        <section className="panel" style={{ marginTop: 14 }}>
          <div className="panel__head">
            <h2 className="panel__title">节点状态</h2>
          </div>
          <p className="hint-text">
            已点亮：效果已生效。可点亮：档案与资源齐备。缺少档案：先去抽卡。资源不足：等待产出或调整采用组合。
          </p>
        </section>
      </div>

      <NodeDrawer
        nodeId={selectedNode}
        onClose={() => setSelectedNode(null)}
      />
    </div>
  );
}
