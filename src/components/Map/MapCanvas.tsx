import { useId } from 'react';
import {
  CHAPTER_POINTS,
  GATE_POINT,
  MAP_WORLD,
} from '../../content/chapters';
import { getEraById } from '../../content/eras';

type Props = {
  eraId: number;
  showGate: boolean;
};

const GRID = Array.from({ length: 21 }, (_, i) => i * 100);

const REGION_LABELS: Record<number, { text: string; x: number; y: number; rotate?: number }[]> = {
  1: [
    { text: '北境荒原', x: 470, y: 250, rotate: 0 },
    { text: '长河', x: 790, y: 700, rotate: -12 },
    { text: '观星高地', x: 1450, y: 330, rotate: 0 },
    { text: '无名之海', x: 300, y: 1180, rotate: 0 },
  ],
  2: [
    { text: '炉火丘陵', x: 470, y: 250, rotate: 0 },
    { text: '王城平原', x: 790, y: 700, rotate: -12 },
    { text: '泥板神殿', x: 1450, y: 330, rotate: 0 },
    { text: '内海', x: 300, y: 1180, rotate: 0 },
  ],
  3: [
    { text: '铁岭', x: 470, y: 250, rotate: 0 },
    { text: '商道河谷', x: 790, y: 700, rotate: -12 },
    { text: '城邦群', x: 1450, y: 330, rotate: 0 },
    { text: '外海', x: 300, y: 1180, rotate: 0 },
  ],
  4: [
    { text: '关外草原', x: 470, y: 250, rotate: 0 },
    { text: '丝路', x: 790, y: 700, rotate: -12 },
    { text: '天下', x: 1450, y: 330, rotate: 0 },
    { text: '季风洋', x: 300, y: 1180, rotate: 0 },
  ],
};

/** 文明地图底图：海陆、山脉、河道与一条贯穿三幕的旧道。 */
export function MapCanvas({ eraId, showGate }: Props) {
  const raw = useId().replace(/:/g, '');
  const accent = getEraById(eraId).palette.accent;
  const seaId = `map-sea-${raw}`;
  const landId = `map-land-${raw}`;
  const glowId = `map-glow-${raw}`;

  const labels = REGION_LABELS[eraId] ?? REGION_LABELS[1];
  const [first, second, third] = CHAPTER_POINTS;

  const route = [
    `M ${first.x} ${first.y}`,
    `C ${first.x + 120} ${first.y + 60}, ${second.x - 220} ${second.y - 220}, ${second.x} ${second.y}`,
    `C ${second.x + 160} ${second.y + 40}, ${third.x - 220} ${third.y + 220}, ${third.x} ${third.y}`,
    showGate
      ? `C ${third.x + 70} ${third.y + 140}, ${GATE_POINT.x - 70} ${GATE_POINT.y - 90}, ${GATE_POINT.x} ${GATE_POINT.y}`
      : '',
  ].join(' ');

  return (
    <svg
      className="civ-map__canvas"
      viewBox={`0 0 ${MAP_WORLD.width} ${MAP_WORLD.height}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={seaId} cx="50%" cy="42%" r="70%">
          <stop offset="0%" stopColor="#17201d" />
          <stop offset="100%" stopColor="#080b0b" />
        </radialGradient>
        <linearGradient id={landId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d241c" />
          <stop offset="100%" stopColor="#121710" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.26" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={MAP_WORLD.width} height={MAP_WORLD.height} fill={`url(#${seaId})`} />

      <g stroke={accent} strokeOpacity="0.06" strokeWidth="1">
        {GRID.map((value) => (
          <line key={`v${value}`} x1={value} y1="0" x2={value} y2={MAP_WORLD.height} />
        ))}
        {GRID.map((value) => (
          <line key={`h${value}`} x1="0" y1={value} x2={MAP_WORLD.width} y2={value} />
        ))}
      </g>

      <g>
        <path
          d="M150 360 C230 220 400 140 570 180 C720 216 800 320 770 470 C746 596 820 676 960 706 C1086 733 1132 852 1078 984 C1018 1130 856 1218 690 1184 C536 1152 438 1042 432 900 C426 780 330 736 236 682 C120 616 84 486 150 360 Z"
          fill={`url(#${landId})`}
          stroke={accent}
          strokeOpacity="0.42"
          strokeWidth="2"
        />
        <path
          d="M1280 268 C1400 172 1592 178 1704 292 C1812 402 1836 548 1766 672 C1700 790 1748 900 1668 1012 C1586 1128 1412 1156 1310 1048 C1214 946 1252 800 1298 678 C1348 548 1196 382 1280 268 Z"
          fill={`url(#${landId})`}
          stroke={accent}
          strokeOpacity="0.42"
          strokeWidth="2"
        />
        <path
          d="M1470 640 C1520 612 1580 620 1612 664 C1640 704 1622 752 1576 768 C1530 784 1480 758 1464 712 C1454 682 1454 656 1470 640 Z"
          fill="#141a13"
          stroke={accent}
          strokeOpacity="0.24"
        />
      </g>

      <g fill="none" stroke={accent} strokeOpacity="0.18" strokeWidth="1.4">
        <path d="M620 260 C660 360 640 470 700 560 C760 648 850 680 900 760" />
        <path d="M760 260 C800 340 790 430 830 500" />
        <path d="M1580 340 C1560 440 1600 520 1580 620 C1562 706 1590 780 1570 860" />
        <path d="M1400 380 C1440 450 1420 520 1460 580" />
      </g>

      <g fill="none" stroke={accent} strokeOpacity="0.5" strokeWidth="2">
        <path d="M660 470 C740 520 780 590 760 668" />
        <path d="M1460 700 C1520 740 1550 800 1540 880" />
      </g>

      <g fill={accent} fillOpacity="0.3" stroke={accent} strokeOpacity="0.5" strokeWidth="1.5">
        {[
          [660, 330],
          [700, 300],
          [736, 336],
          [776, 302],
          [1480, 360],
          [1518, 330],
          [1556, 366],
          [1594, 334],
          [1632, 370],
        ].map(([x, y], index) => (
          <path key={index} d={`M${x - 22} ${y + 26} L${x} ${y - 16} L${x + 22} ${y + 26} Z`} />
        ))}
      </g>

      <g fill={accent} fillOpacity="0.18">
        {[
          [300, 760],
          [334, 792],
          [362, 748],
          [398, 780],
          [1260, 840],
          [1292, 876],
          [1324, 830],
          [1360, 862],
          [1420, 920],
          [960, 1120],
          [1000, 1148],
          [920, 1176],
        ].map(([cx, cy], index) => (
          <circle key={index} cx={cx} cy={cy} r={index % 3 === 0 ? 8 : 5} />
        ))}
      </g>

      <path
        d={route}
        fill="none"
        stroke={accent}
        strokeOpacity="0.55"
        strokeWidth="3"
        strokeDasharray="3 16"
        strokeLinecap="round"
        className="civ-map__route"
      />

      <g fill="none" stroke={accent} strokeOpacity="0.12">
        <rect x="46" y="46" width={MAP_WORLD.width - 92} height={MAP_WORLD.height - 92} />
        <rect x="58" y="58" width={MAP_WORLD.width - 116} height={MAP_WORLD.height - 116} />
      </g>

      <g fill={accent} fillOpacity="0.28" fontSize="26" letterSpacing="8" fontFamily="var(--font-serif)">
        {labels.map((label) => (
          <text
            key={label.text}
            x={label.x}
            y={label.y}
            transform={label.rotate ? `rotate(${label.rotate} ${label.x} ${label.y})` : undefined}
          >
            {label.text}
          </text>
        ))}
      </g>

      <g
        transform="translate(1750 490) scale(1.8)"
        stroke={accent}
        strokeOpacity="0.4"
        fill="none"
      >
        <circle r="46" strokeOpacity="0.22" />
        <circle r="30" strokeOpacity="0.14" />
        <path d="M0 -52 L10 0 L0 52 L-10 0 Z" fill={accent} fillOpacity="0.25" stroke="none" />
        <path d="M-52 0 L0 10 L52 0 L0 -10 Z" strokeOpacity="0.2" />
        <text
          x="0"
          y="-62"
          textAnchor="middle"
          fill={accent}
          fillOpacity="0.65"
          stroke="none"
          fontSize="18"
          letterSpacing="2"
        >
          N
        </text>
      </g>

      <g fill={accent} fillOpacity="0.22" fontSize="17" fontFamily="var(--font-mono)" letterSpacing="3">
        <text x="110" y={MAP_WORLD.height - 92}>MARE INCOGNITUM</text>
        <text x={MAP_WORLD.width - 290} y={MAP_WORLD.height - 92}>THE CIVIL ATLAS</text>
      </g>

      <g stroke={accent} strokeOpacity="0.4" strokeWidth="2">
        {[
          [90, 90, 1, 1],
          [MAP_WORLD.width - 90, 90, -1, 1],
          [90, MAP_WORLD.height - 90, 1, -1],
          [MAP_WORLD.width - 90, MAP_WORLD.height - 90, -1, -1],
        ].map(([x, y, dx, dy], index) => (
          <path key={index} d={`M${x} ${y + dy * 26} L${x} ${y} L${x + dx * 26} ${y}`} />
        ))}
      </g>

      <ellipse cx={first.x} cy={first.y} rx="260" ry="220" fill={`url(#${glowId})`} />
      <ellipse cx={second.x} cy={second.y} rx="260" ry="220" fill={`url(#${glowId})`} />
      <ellipse cx={third.x} cy={third.y} rx="260" ry="220" fill={`url(#${glowId})`} />
    </svg>
  );
}
