import { CATEGORY_META, type Category, type TechNode } from '../../game/types';
import { CURRENT_ERA } from '../../content/eras';
import { TECH_NODES } from '../../content/nodes';
import { getNodeStatus } from '../../game/techTree';
import { useGameStore } from '../../game/store';

const LANE_Y: Record<Category, number> = {
  science: 84,
  engineering: 184,
  humanities: 284,
  philosophy: 384,
};

const STATUS_TEXT: Record<string, string> = {
  lit: '已点亮',
  available: '可点亮',
  'missing-cards': '缺卡',
  insufficient: '资源不足',
};

function nodePosition(node: TechNode): { x: number; y: number } {
  if (node.lane !== 'cross') {
    return { x: 310, y: LANE_Y[node.lane] };
  }
  return node.id === 'n1_09' ? { x: 640, y: 134 } : { x: 640, y: 334 };
}

const LINKS: Array<{ from: string; to: string }> = [
  { from: 'n1_01', to: 'n1_09' },
  { from: 'n1_05', to: 'n1_09' },
  { from: 'n1_03', to: 'n1_10' },
  { from: 'n1_07', to: 'n1_10' },
];

export function TechTreeCanvas({
  onSelectNode,
}: {
  onSelectNode: (nodeId: string) => void;
}) {
  const save = useGameStore((state) => state.save);
  const lit = new Set(save.litNodes);

  return (
    <div className="tech__canvas-wrap">
      <svg className="tech__canvas" viewBox="0 0 1000 470" role="img" aria-label="蒙昧时代科技树">
        <text x="28" y="26" className="eyebrow">
          {CURRENT_ERA.name} · {lit.size} / {CURRENT_ERA.nodeTarget} 已点亮
        </text>

        {(Object.keys(LANE_Y) as Category[]).map((lane) => (
          <g key={lane}>
            <line
              x1="150"
              y1={LANE_Y[lane]}
              x2="940"
              y2={LANE_Y[lane]}
              stroke="rgba(58,50,42,0.18)"
              strokeWidth="1"
            />
            <text x="28" y={LANE_Y[lane] + 2} className="tech-lane-label">
              {CATEGORY_META[lane].glyph} {CATEGORY_META[lane].name}
            </text>
            <text x="28" y={LANE_Y[lane] + 20} className="tech-lane-sub">
              {CATEGORY_META[lane].hall}
            </text>
          </g>
        ))}

        {LINKS.map((link) => {
          const from = TECH_NODES.find((node) => node.id === link.from);
          const to = TECH_NODES.find((node) => node.id === link.to);
          if (!from || !to) return null;
          const a = nodePosition(from);
          const b = nodePosition(to);
          return (
            <path
              key={`${link.from}-${link.to}`}
              d={`M${a.x + 38} ${a.y} C${a.x + 150} ${a.y} ${b.x - 150} ${b.y} ${b.x - 40} ${b.y}`}
              className={`tech-link${lit.has(from.id) && lit.has(to.id) ? ' is-lit' : ''}`}
            />
          );
        })}

        {TECH_NODES.map((node) => {
          const position = nodePosition(node);
          const status = getNodeStatus(node, save).status;
          return (
            <g
              key={node.id}
              className={`tech-node is-${status}`}
              transform={`translate(${position.x} ${position.y})`}
              onClick={() => onSelectNode(node.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelectNode(node.id);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`${node.name}，${STATUS_TEXT[status]}`}
            >
              <circle className="tech-node__ring" r="45" />
              <circle className="tech-node__seal" r="37" />
              <text className="tech-node__label" y="-2">
                {node.name}
              </text>
              <text className="tech-node__sub" y="17">
                {STATUS_TEXT[status]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
