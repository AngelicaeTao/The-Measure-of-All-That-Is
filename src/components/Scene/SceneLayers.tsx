import { useId } from 'react';
import type { Era } from '../../game/types';

export function SceneLayers({ era }: { era: Era }) {
  const rawId = useId().replace(/:/g, '');
  const skyId = `sky-${rawId}`;
  const groundId = `ground-${rawId}`;
  const glowId = `glow-${rawId}`;
  const fireGlowId = `fire-glow-${rawId}`;
  const moonGlowId = `moon-glow-${rawId}`;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={era.palette.skyTop} />
          <stop offset="72%" stopColor={era.palette.skyBottom} />
          <stop offset="100%" stopColor="#3A2A1D" />
        </linearGradient>
        <linearGradient id={groundId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={era.palette.ground} />
          <stop offset="100%" stopColor="#241A12" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="100%" r="70%">
          <stop offset="0%" stopColor="#C79A52" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#C79A52" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={fireGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D9A15C" stopOpacity="0.34" />
          <stop offset="60%" stopColor="#B06A38" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#B06A38" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={moonGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EBD9AE" stopOpacity="0.2" />
          <stop offset="52%" stopColor="#D9BD82" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#D9BD82" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1600" height="900" fill={`url(#${groundId})`} />
      <rect width="1600" height="620" fill={`url(#${skyId})`} />

      <g fill="#EBD9AE">
        {[
          [180, 96, 1.5, 0.5],
          [318, 168, 1, 0.32],
          [468, 78, 1.8, 0.42],
          [620, 138, 1, 0.3],
          [742, 54, 1.4, 0.38],
          [890, 120, 1, 0.28],
          [1010, 72, 1.6, 0.45],
          [1112, 156, 1, 0.3],
          [1288, 98, 1.2, 0.36],
          [1436, 176, 1, 0.26],
          [1520, 62, 1.5, 0.4],
        ].map(([cx, cy, r, opacity], index) => (
          <circle
            key={index}
            cx={cx}
            cy={cy}
            r={r}
            opacity={opacity}
          />
        ))}
      </g>

      <circle cx="1180" cy="178" r="148" fill={`url(#${moonGlowId})`} />
      <circle cx="1180" cy="178" r="52" fill="#EBD9AE" opacity="0.72" />
      <circle
        cx="1180"
        cy="178"
        r="67"
        fill="none"
        stroke="#EBD9AE"
        strokeWidth="1.6"
        opacity="0.16"
      />
      <circle cx="1162" cy="162" r="9" fill="#B08A4A" opacity="0.14" />
      <circle cx="1198" cy="190" r="13" fill="#B08A4A" opacity="0.11" />
      <circle cx="1188" cy="148" r="6" fill="#B08A4A" opacity="0.12" />

      <ellipse cx="800" cy="620" rx="760" ry="220" fill={`url(#${glowId})`} />

      <path
        d="M0 520 L150 420 L280 486 L420 392 L560 494 L720 408 L880 500 L1030 430 L1190 508 L1360 448 L1600 520 L1600 620 L0 620 Z"
        fill="#2C2219"
        opacity="0.7"
      />
      <path
        d="M0 560 L220 492 L390 548 L620 500 L820 556 L1050 512 L1280 562 L1600 520 L1600 660 L0 660 Z"
        fill="#221A13"
        opacity="0.78"
      />
      <path
        d="M0 520 L150 420 L280 486 L420 392 L560 494 L720 408 L880 500 L1030 430 L1190 508 L1360 448 L1600 520"
        fill="none"
        stroke="#B08A4A"
        strokeWidth="1.4"
        opacity="0.16"
      />
      <path
        d="M0 560 L220 492 L390 548 L620 500 L820 556 L1050 512 L1280 562 L1600 520"
        fill="none"
        stroke="#C79A52"
        strokeWidth="1.2"
        opacity="0.12"
      />

      <path
        d="M0 600 C260 570 520 604 760 596 C1040 586 1320 606 1600 580 L1600 900 L0 900 Z"
        fill={era.palette.ground}
      />
      <ellipse cx="740" cy="720" rx="320" ry="110" fill={`url(#${fireGlowId})`} />
      <ellipse cx="740" cy="724" rx="190" ry="46" fill="#5A4128" opacity="0.22" />
      <path
        d="M0 680 C240 650 420 690 660 676 C940 660 1200 690 1600 652"
        stroke="#8A6B3A"
        strokeWidth="2"
        fill="none"
        opacity="0.28"
      />

      {era.id === 1 ? (
        <>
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
        </>
      ) : (
        <g>
          <path
            d="M70 690 V620 H150 V565 H235 V510 H320 V565 H405 V620 H485 V690 Z"
            fill="#1B302D"
            opacity="0.96"
          />
          <path
            d="M70 620 H150 V565 H235 V510 H320 V565 H405 V620 H485"
            fill="none"
            stroke={era.palette.accent}
            strokeWidth="2"
            opacity="0.3"
          />
          <path
            d="M250 690 V610 H305 V690 M178 690 V642 H218 V690 M338 690 V642 H378 V690"
            fill="#101F1E"
            stroke={era.palette.accent}
            strokeWidth="1.5"
            opacity="0.8"
          />
          <path
            d="M520 690 V570 H545 V690 M565 690 V540 H590 V690 M610 690 V590 H635 V690"
            fill="#1B302D"
            stroke={era.palette.accent}
            strokeWidth="1.5"
            opacity="0.76"
          />
        </g>
      )}

      <path
        d="M1000 900 C1052 812 1136 776 1260 752 C1390 726 1500 704 1600 662 L1600 900 Z"
        fill="#2C4143"
        opacity="0.55"
      />
      <path
        d="M1040 850 C1120 806 1230 782 1340 760"
        stroke="#7F9690"
        strokeWidth="2.5"
        fill="none"
        opacity="0.3"
      />
      <path
        d="M1120 890 C1190 850 1280 828 1400 804"
        stroke="#7F9690"
        strokeWidth="2"
        fill="none"
        opacity="0.22"
      />

      <g stroke="#6D5942" strokeWidth="3" fill="none" opacity="0.45">
        <path d="M1500 640 L1500 600" />
        <ellipse cx="1500" cy="590" rx="16" ry="11" fill="#6D5942" fillOpacity="0.2" stroke="none" />
        <path d="M1545 654 L1545 620" />
        <ellipse cx="1545" cy="612" rx="12" ry="8" fill="#6D5942" fillOpacity="0.18" stroke="none" />
        <path d="M650 642 L650 612" />
        <ellipse cx="650" cy="604" rx="12" ry="8" fill="#6D5942" fillOpacity="0.18" stroke="none" />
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
            fill="#E3D5B8"
            opacity="0.35"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </g>
    </g>
  );
}
