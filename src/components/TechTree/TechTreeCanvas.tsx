import { CATEGORY_META, type Category, type TechNode } from '../../game/types';
import { getEraNodes, getLitNodes, getNodeStatus } from '../../game/techTree';
import { getEraById } from '../../content/eras';
import { useGameStore } from '../../game/store';

const LANE_Y: Record<Category, number> = {
  science: 70,
  engineering: 160,
  humanities: 250,
  philosophy: 340,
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

const ROOT_X = 300;
const SECOND_X = 640;
const CROSS_X = 1000;

const ERA2_POS: Record<string, { x: number; y: number }> = {
  n2_01: { x: 280, y: 70 },
  n2_02: { x: 430, y: 160 },
  n2_03: { x: 430, y: 250 },
  n2_04: { x: 640, y: 70 },
  n2_05: { x: 640, y: 160 },
  n2_06: { x: 980, y: 210 },
};

const ERA3_POS: Record<string, { x: number; y: number }> = {
  n3_01: { x: 280, y: 70 },
  n3_02: { x: 430, y: 250 },
  n3_03: { x: 640, y: 250 },
  n3_04: { x: 430, y: 160 },
  n3_05: { x: 640, y: 160 },
  n3_06: { x: 980, y: 210 },
};

const ERA4_POS: Record<string, { x: number; y: number }> = {
  n4_01: { x: 280, y: 70 },
  n4_02: { x: 430, y: 160 },
  n4_03: { x: 640, y: 250 },
  n4_04: { x: 430, y: 70 },
  n4_05: { x: 640, y: 340 },
  n4_06: { x: 980, y: 210 },
};

function nodePosition(node: TechNode): { x: number; y: number } {
  const override =
    ERA2_POS[node.id] ?? ERA3_POS[node.id] ?? ERA4_POS[node.id];
  if (override) return override;
  const crossY = node.id === 'n1_09' ? 115 : 295;
  if (node.lane === 'cross') {
    return { x: CROSS_X, y: crossY };
  }

  const tier = node.requires.nodes?.length ? SECOND_X : ROOT_X;
  return { x: tier, y: LANE_Y[node.lane] };
}

function linkPath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const startX = a.x + 38;
  const endX = b.x - 40;
  if (a.y === b.y) {
    return `M${startX} ${a.y} H${endX}`;
  }

  const busX = b.x - 92;
  const dir = b.y > a.y ? 1 : -1;
  return [
    `M${startX} ${a.y}`,
    `H${busX - 10}`,
    `Q${busX} ${a.y} ${busX} ${a.y + dir * 10}`,
    `V${b.y - dir * 10}`,
    `Q${busX} ${b.y} ${busX + 10} ${b.y}`,
    `H${endX}`,
  ].join(' ');
}

export function TechTreeCanvas({
  onSelectNode,
}: {
  onSelectNode: (nodeId: string) => void;
}) {
  const save = useGameStore((state) => state.save);
  const nodes = getEraNodes(save.eraId);
  const lit = new Set(getLitNodes(save));
  const era = getEraById(save.eraId);

  const links = nodes.flatMap((node) =>
    (node.requires.nodes ?? []).map((fromId) => ({ from: fromId, to: node.id })),
  );

  const lanes: Category[] = ['science', 'engineering', 'humanities', 'philosophy'];
  const mobileGroups = [
    ...lanes.map((lane) => ({
      key: lane,
      label: CATEGORY_META[lane].name,
      items: nodes.filter((node) => node.lane === lane),
    })),
    {
      key: 'cross' as const,
      label: '协同',
      items: nodes.filter((node) => node.lane === 'cross'),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <>
      <div className="tech__canvas-wrap">
      <svg
        className="tech__canvas"
        viewBox="0 0 1200 390"
        role="img"
        aria-label={`${era.name}科技树，${nodes.length} 个节点`}
      >
        <text x={ROOT_X} y="24" className="tech-tier-label" textAnchor="middle">
          根基
        </text>
        <text x={SECOND_X} y="24" className="tech-tier-label" textAnchor="middle">
          发展
        </text>
        <text x={CROSS_X} y="24" className="tech-tier-label" textAnchor="middle">
          协同
        </text>

        <line x1="470" y1="36" x2="470" y2="382" className="tech-tier-rule" />
        <line x1="820" y1="36" x2="820" y2="382" className="tech-tier-rule" />

        {(Object.keys(LANE_Y) as Category[]).map((lane) => (
          <g key={lane}>
            <rect
              x="170"
              y={LANE_Y[lane] - 38}
              width="1010"
              height="76"
              className="tech-lane-band"
            />
            <line
              x1="170"
              y1={LANE_Y[lane]}
              x2="1180"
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
          const from = nodes.find((node) => node.id === link.from);
          const to = nodes.find((node) => node.id === link.to);
          if (!from || !to) return null;
          const a = nodePosition(from);
          const b = nodePosition(to);
          const bothLit = lit.has(from.id) && lit.has(to.id);
          const ready = lit.has(from.id) && !lit.has(to.id);
          return (
            <path
              key={`${link.from}-${link.to}`}
              d={linkPath(a, b)}
              className={`tech-link${bothLit ? ' is-lit' : ''}${
                ready ? ' is-ready' : ''
              }`}
            />
          );
        })}

        {nodes.map((node) => {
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
              <circle className="tech-node__seal" r="33" />
              <text className="tech-node__label" y="-7">
                {node.name}
              </text>
              <text className="tech-node__sub" y="9">
                {STATUS_TEXT[status]}
              </text>
              <text className="tech-node__effect" y="24">
                {effect}
              </text>
            </g>
          );
        })}
      </svg>
      </div>

      <div className="tech-mobile">
        {mobileGroups.map((group) => {
          const groupLit = group.items.filter((node) => lit.has(node.id)).length;
          return (
            <section className="tech-mobile__lane" key={group.key}>
              <div className="tech-mobile__head">
                <span>{group.label}</span>
                <span className="mono">
                  {groupLit} / {group.items.length}
                </span>
              </div>
              {group.items.map((node) => {
                const status = getNodeStatus(node, save).status;
                return (
                  <button
                    type="button"
                    className="tech-mobile__node"
                    key={node.id}
                    onClick={() => onSelectNode(node.id)}
                  >
                    <span
                      className={`tech-mobile__dot is-${status}`}
                      aria-hidden="true"
                    />
                    <span className="tech-mobile__name">{node.name}</span>
                    <span className={`tech-mobile__status is-${status}`}>
                      {STATUS_TEXT[status]}
                    </span>
                    <span className="tech-mobile__effect">
                      {EFFECT_LABEL[node.effect.resource]}+
                      {Math.round(node.effect.pct * 100)}%
                    </span>
                  </button>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}
