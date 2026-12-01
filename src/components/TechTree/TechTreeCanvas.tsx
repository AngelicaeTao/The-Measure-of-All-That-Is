import { CATEGORY_META, type Category, type TechNode } from '../../game/types';
import { TECH_NODES } from '../../content/nodes';
import { getNodeStatus } from '../../game/techTree';
import { useGameStore } from '../../game/store';

const LANE_Y: Record<Category, number> = {
  science: 88,
  engineering: 176,
  humanities: 264,
  philosophy: 352,
};

const STATUS_TEXT: Record<string, string> = {
  lit: '已点亮',
  available: '可点亮',
  locked: '前置未启',
  'missing-cards': '缺档案',
  insufficient: '资源不足',
};

const EFFECT_LABEL: Record<string, string> = {
  k: '知',
  m: '材',
  i: '望',
};

const ROOT_X = 236;
const SECOND_X = 524;
const CROSS_X = 806;

function nodePosition(node: TechNode): { x: number; y: number } {
  const crossY = node.id === 'n1_09' ? 132 : 308;
  if (node.lane === 'cross') {
    return { x: CROSS_X, y: crossY };
  }

  const tier = node.requires.nodes?.length ? SECOND_X : ROOT_X;
  return { x: tier, y: LANE_Y[node.lane] };
}

export function TechTreeCanvas({
  onSelectNode,
}: {
  onSelectNode: (nodeId: string) => void;
}) {
  const save = useGameStore((state) => state.save);
  const lit = new Set(save.litNodes);

  const links = TECH_NODES.flatMap((node) =>
    (node.requires.nodes ?? []).map((fromId) => ({ from: fromId, to: node.id })),
  );

  return (
    <div className="tech__canvas-wrap">
      <svg
        className="tech__canvas"
        viewBox="0 0 1000 420"
        role="img"
        aria-label="蒙昧时代科技树，10 个节点"
      >
        <text x={ROOT_X} y="26" className="tech-tier-label" textAnchor="middle">
          根基
        </text>
        <text x={SECOND_X} y="26" className="tech-tier-label" textAnchor="middle">
          发展
        </text>
        <text x={CROSS_X} y="26" className="tech-tier-label" textAnchor="middle">
          协同
        </text>

        <line x1="372" y1="38" x2="372" y2="398" className="tech-tier-rule" />
        <line x1="656" y1="38" x2="656" y2="398" className="tech-tier-rule" />

        {(Object.keys(LANE_Y) as Category[]).map((lane) => (
          <g key={lane}>
            <rect
              x="150"
              y={LANE_Y[lane] - 38}
              width="810"
              height="76"
              className="tech-lane-band"
            />
            <line
              x1="150"
              y1={LANE_Y[lane]}
              x2="960"
              y2={LANE_Y[lane]}
              className="tech-lane-rule"
            />
            <text x="24" y={LANE_Y[lane] + 1} className="tech-lane-label">
              {CATEGORY_META[lane].glyph} {CATEGORY_META[lane].name}
            </text>
            <text x="24" y={LANE_Y[lane] + 18} className="tech-lane-sub">
              {CATEGORY_META[lane].hall}
            </text>
          </g>
        ))}

        {links.map((link) => {
          const from = TECH_NODES.find((node) => node.id === link.from);
          const to = TECH_NODES.find((node) => node.id === link.to);
          if (!from || !to) return null;
          const a = nodePosition(from);
          const b = nodePosition(to);
          const bothLit = lit.has(from.id) && lit.has(to.id);
          const ready = lit.has(from.id) && !lit.has(to.id);
          return (
            <path
              key={`${link.from}-${link.to}`}
              d={`M${a.x + 36} ${a.y} C${a.x + 126} ${a.y} ${b.x - 126} ${b.y} ${b.x - 38} ${b.y}`}
              className={`tech-link${bothLit ? ' is-lit' : ''}${
                ready ? ' is-ready' : ''
              }`}
            />
          );
        })}

        {TECH_NODES.map((node) => {
          const position = nodePosition(node);
          const status = getNodeStatus(node, save).status;
          const effect = `${EFFECT_LABEL[node.effect.resource]}+${Math.round(
            node.effect.pct * 100,
          )}%`;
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
              aria-label={`${node.name}，${STATUS_TEXT[status]}，${effect}`}
            >
              <circle className="tech-node__ring" r="38" />
              <circle className="tech-node__seal" r="32" />
              <text className="tech-node__label" y="-6">
                {node.name}
              </text>
              <text className="tech-node__sub" y="8">
                {STATUS_TEXT[status]}
              </text>
              <text className="tech-node__effect" y="22">
                {effect}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
