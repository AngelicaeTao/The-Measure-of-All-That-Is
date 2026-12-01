import { useId } from 'react';
import type { Era } from '../../game/types';

export function SceneLayers({ era }: { era: Era }) {
  const rawId = useId().replace(/:/g, '');
  const skyId = `sky-${rawId}`;
  const groundId = `ground-${rawId}`;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={era.palette.skyTop} />
          <stop offset="72%" stopColor={era.palette.skyBottom} />
          <stop offset="100%" stopColor="#7A6248" />
        </linearGradient>
        <linearGradient id={groundId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={era.palette.ground} />
          <stop offset="100%" stopColor="#4E3D2A" />
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill={`url(#${groundId})`} />
      <rect width="1600" height="620" fill={`url(#${skyId})`} />

      <circle cx="1180" cy="178" r="58" fill="#EBD9AE" opacity="0.5" />
      <circle cx="1180" cy="178" r="76" fill="none" stroke="#EBD9AE" strokeWidth="2" opacity="0.2" />

      <path
        d="M0 520 L150 420 L280 486 L420 392 L560 494 L720 408 L880 500 L1030 430 L1190 508 L1360 448 L1600 520 L1600 620 L0 620 Z"
        fill="#5C4B39"
        opacity="0.55"
      />
      <path
        d="M0 560 L220 492 L390 548 L620 500 L820 556 L1050 512 L1280 562 L1600 520 L1600 660 L0 660 Z"
        fill="#46382A"
        opacity="0.6"
      />

      <path
        d="M0 600 C260 570 520 604 760 596 C1040 586 1320 606 1600 580 L1600 900 L0 900 Z"
        fill={era.palette.ground}
      />
      <path
        d="M0 680 C240 650 420 690 660 676 C940 660 1200 690 1600 652"
        stroke="#B79A6D"
        strokeWidth="2"
        fill="none"
        opacity="0.35"
      />

      <path
        d="M92 690 C70 540 118 402 236 362 C354 322 470 392 456 540 C450 596 452 650 462 690 Z"
        fill="#33291F"
        opacity="0.9"
      />
      <path
        d="M150 688 C138 570 176 462 260 432 C346 402 412 462 402 570 C398 614 402 662 410 688 Z"
        fill="#211A14"
        opacity="0.95"
      />

      <path
        d="M1000 900 C1052 812 1136 776 1260 752 C1390 726 1500 704 1600 662 L1600 900 Z"
        fill="#4E6668"
        opacity="0.62"
      />
      <path
        d="M1040 850 C1120 806 1230 782 1340 760"
        stroke="#A9B6AE"
        strokeWidth="2.5"
        fill="none"
        opacity="0.35"
      />
      <path
        d="M1120 890 C1190 850 1280 828 1400 804"
        stroke="#A9B6AE"
        strokeWidth="2"
        fill="none"
        opacity="0.25"
      />

      <g stroke="#3B2F23" strokeWidth="3" fill="none" opacity="0.55">
        <path d="M1500 640 L1500 600" />
        <ellipse cx="1500" cy="590" rx="16" ry="11" fill="#3B2F23" fillOpacity="0.25" stroke="none" />
        <path d="M1545 654 L1545 620" />
        <ellipse cx="1545" cy="612" rx="12" ry="8" fill="#3B2F23" fillOpacity="0.22" stroke="none" />
        <path d="M650 642 L650 612" />
        <ellipse cx="650" cy="604" rx="12" ry="8" fill="#3B2F23" fillOpacity="0.22" stroke="none" />
      </g>

      <g className="scene__dust">
        {[
          [220, 520, 0],
          [360, 480, 1.2],
          [520, 610, 0.6],
          [760, 520, 1.8],
          [980, 600, 0.9],
          [1120, 500, 2.4],
          [1320, 620, 1.5],
          [1480, 540, 0.3],
        ].map(([cx, cy, delay], index) => (
          <circle
            key={index}
            cx={cx}
            cy={cy}
            r={index % 3 === 0 ? 2.4 : 1.6}
            fill="#F4ECDA"
            opacity="0.5"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </g>
    </g>
  );
}
