import { useId } from 'react';

type Props = {
  eraId: number;
  chapter: string;
};

/** 每一幕独立的 SVG 远景，与场景道具叠加，不依赖位图。 */
export function ChapterBackdrop({ eraId, chapter }: Props) {
  const raw = useId().replace(/:/g, '');
  const skyId = `ch-sky-${raw}`;
  const groundId = `ch-ground-${raw}`;
  const glowId = `ch-glow-${raw}`;
  const key = eraId === 1 ? `e1-${chapter}` : `e2-${chapter}`;

  const sky: Record<string, [string, string]> = {
    'e1-hearth': ['#150f09', '#5b3a21'],
    'e1-river': ['#0c1418', '#2f4b4a'],
    'e1-stars': ['#080b1a', '#23294a'],
    'e2-forge': ['#0b1514', '#4a2a1c'],
    'e2-city': ['#0d1f22', '#3f6660'],
    'e2-temple': ['#141820', '#4c5340'],
  };
  const ground: Record<string, string> = {
    'e1-hearth': '#2e2116',
    'e1-river': '#1c302c',
    'e1-stars': '#12172b',
    'e2-forge': '#201812',
    'e2-city': '#1d3634',
    'e2-temple': '#2b2b25',
  };
  const accent: Record<string, string> = {
    'e1-hearth': '#c79a52',
    'e1-river': '#7fa9a2',
    'e1-stars': '#9aa6d6',
    'e2-forge': '#d18a4c',
    'e2-city': '#83b49c',
    'e2-temple': '#c9b071',
  };
  const [skyTop, skyBottom] = sky[key] ?? ['#12100c', '#3a2a1d'];
  const groundColor = ground[key] ?? '#241a12';
  const accentColor = accent[key] ?? '#c79a52';

  return (
    <svg
      className="chapter__backdrop"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="78%" stopColor={skyBottom} />
          <stop offset="100%" stopColor={groundColor} />
        </linearGradient>
        <linearGradient id={groundId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={groundColor} />
          <stop offset="100%" stopColor="#120e09" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="60%" r="55%">
          <stop offset="0%" stopColor={accentColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1600" height="900" fill={`url(#${skyId})`} />

      {(eraId === 1 && chapter === 'stars') || (eraId === 2 && chapter === 'temple') ? (
        <g fill="#e9dfc4">
          {[
            [180, 110, 1.6, 0.5],
            [360, 200, 1, 0.32],
            [520, 96, 1.8, 0.44],
            [700, 170, 1, 0.3],
            [860, 70, 1.4, 0.4],
            [1010, 190, 1, 0.28],
            [1180, 120, 1.6, 0.46],
            [1330, 210, 1, 0.3],
            [1470, 90, 1.4, 0.38],
          ].map(([cx, cy, r, opacity], index) => (
            <circle key={index} cx={cx} cy={cy} r={r} opacity={opacity} />
          ))}
        </g>
      ) : null}

      <ellipse cx="800" cy="640" rx="820" ry="300" fill={`url(#${glowId})`} />

      {key === 'e1-hearth' ? (
        <>
          <path d="M0 560 L210 470 L380 540 L560 460 L760 550 L980 480 L1200 560 L1380 500 L1600 566 L1600 900 L0 900 Z" fill="#241a12" opacity="0.85" />
          <path d="M0 640 C300 610 620 650 900 632 C1140 618 1380 648 1600 620 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <path d="M60 700 C40 560 96 470 210 440 C330 410 410 490 396 620 C392 680 398 700 404 760 Z" fill="#1b140e" />
          <path d="M120 704 C108 596 150 512 224 488 C300 464 358 520 344 626 C340 668 346 700 352 748 Z" fill="#0f0b07" />
          <path d="M1180 720 L1300 590 L1420 720 Z" fill="#2a2118" opacity="0.9" />
          <path d="M1240 720 L1300 642 L1360 720 Z" fill="#1c1610" />
          <path d="M1060 640 C1130 600 1210 604 1270 640" stroke="#4a3826" strokeWidth="3" fill="none" opacity="0.5" />
          <circle cx="760" cy="700" r="120" fill={`url(#${glowId})`} />
        </>
      ) : null}

      {key === 'e1-river' ? (
        <>
          <path d="M0 540 L240 452 L430 520 L640 448 L860 528 L1080 460 L1300 536 L1480 476 L1600 528 L1600 900 L0 900 Z" fill="#12211f" opacity="0.9" />
          <path d="M0 640 C280 610 560 660 840 640 C1120 620 1380 660 1600 628 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <path d="M0 700 C300 676 620 716 900 698 C1180 680 1400 708 1600 688 L1600 900 L0 900 Z" fill="#0f2321" opacity="0.9" />
          <g stroke={accentColor} strokeWidth="2" fill="none" opacity="0.35">
            <path d="M120 780 C280 764 420 792 560 776" />
            <path d="M760 812 C920 796 1080 824 1240 806" />
            <path d="M1020 764 C1140 752 1260 772 1380 758" />
          </g>
          <path d="M980 700 C1040 736 1140 736 1200 700 C1160 758 1020 758 980 700 Z" fill="#0a1514" opacity="0.85" />
          <path d="M1130 640 L1148 700" stroke="#6d5942" strokeWidth="4" />
          <g stroke="#2c3f38" strokeWidth="3" opacity="0.7">
            <path d="M180 748 C176 720 184 700 196 686" />
            <path d="M212 752 C210 724 218 704 230 690" />
            <path d="M1420 736 C1416 708 1424 688 1436 674" />
          </g>
        </>
      ) : null}

      {key === 'e1-stars' ? (
        <>
          <ellipse cx="820" cy="300" rx="620" ry="130" fill="#cdd6f2" opacity="0.08" transform="rotate(-12 820 300)" />
          <path d="M0 560 L280 470 L520 552 L760 470 L1000 556 L1240 486 L1460 560 L1600 520 L1600 900 L0 900 Z" fill="#141a31" opacity="0.95" />
          <path d="M0 660 C320 630 640 674 940 654 C1180 638 1400 668 1600 640 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <g fill="#0c1022">
            <path d="M980 660 L992 470 L1010 470 L1020 660 Z" />
            <path d="M1100 668 L1108 500 L1124 500 L1132 668 Z" />
            <path d="M1210 672 L1216 520 L1232 520 L1238 672 Z" />
          </g>
          <circle cx="1012" cy="444" r="10" fill={accentColor} opacity="0.4" />
          <circle cx="1210" cy="286" r="46" fill="#e9dfc4" opacity="0.72" />
          <circle cx="1210" cy="286" r="62" fill="none" stroke="#e9dfc4" strokeWidth="1.5" opacity="0.16" />
          <path d="M0 700 C220 676 420 712 620 694" stroke="#3a4266" strokeWidth="2" fill="none" opacity="0.5" />
        </>
      ) : null}

      {key === 'e2-forge' ? (
        <>
          <path d="M0 540 L260 470 L500 540 L740 478 L980 548 L1220 486 L1460 552 L1600 520 L1600 900 L0 900 Z" fill="#1a1310" opacity="0.9" />
          <path d="M0 660 C320 630 640 674 940 654 C1180 638 1400 668 1600 640 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <path d="M180 700 C170 640 200 600 260 588 C330 574 366 620 358 690 C356 706 360 716 364 740 L196 740 C192 722 184 712 180 700 Z" fill="#2a2118" />
          <path d="M236 700 C230 664 244 640 272 634 C302 628 320 650 316 690 C314 704 316 716 318 730 L240 730 C238 718 236 708 236 700 Z" fill="#63301c" opacity="0.55" />
          <ellipse cx="276" cy="738" rx="120" ry="40" fill={accentColor} opacity="0.12" />
          <path d="M276 600 C266 560 280 536 292 520 M300 604 C310 566 300 540 290 522" stroke="#8a6b4a" strokeWidth="3" fill="none" opacity="0.35" />
          <g fill="#d9a15c">
            <circle cx="244" cy="470" r="2.2" opacity="0.5" />
            <circle cx="308" cy="432" r="1.6" opacity="0.35" />
            <circle cx="272" cy="400" r="1.8" opacity="0.3" />
          </g>
          <path d="M1180 700 L1180 620 H1230 V570 H1300 V620 H1350 V700 Z" fill="#16211f" />
          <path d="M1310 700 V560 H1440 V700 Z" fill="#101a18" />
          <path d="M1180 700 H1500" stroke={accentColor} strokeWidth="2" opacity="0.25" />
          <path d="M860 704 L900 620 L980 704" fill="#1a1510" />
          <path d="M960 704 L1010 596 L1090 704" fill="#161210" />
        </>
      ) : null}

      {key === 'e2-city' ? (
        <>
          <path d="M0 560 L220 490 L420 552 L640 496 L860 556 L1080 500 L1300 560 L1500 508 L1600 546 L1600 900 L0 900 Z" fill="#132a28" opacity="0.9" />
          <path d="M0 680 C300 650 620 692 920 672 C1160 656 1400 686 1600 658 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <g fill="#0f2422" stroke={accentColor} strokeWidth="2" strokeOpacity="0.2">
            <path d="M1120 700 V596 H1210 V560 H1290 V596 H1370 V700 Z" />
            <path d="M1180 700 V620 H1240 V700 Z" fill="#081413" />
            <path d="M1288 700 V600 H1340 V560 H1396 V600 H1448 V700 Z" />
          </g>
          <path d="M1300 700 V560" stroke={accentColor} strokeWidth="2" opacity="0.2" />
          <g fill="#142b28">
            <path d="M220 704 V656 H300 V704 Z" />
            <path d="M320 704 V640 H386 V704 Z" />
            <path d="M420 704 V668 H486 V704 Z" />
            <path d="M520 704 V648 H584 V704 Z" />
            <path d="M960 704 V660 H1024 V704 Z" />
          </g>
          <g stroke="#0a1614" strokeWidth="4" fill="none" opacity="0.8">
            <path d="M700 706 L700 640 M660 706 L740 706" />
            <path d="M900 706 L900 648 M864 706 L936 706" />
          </g>
          <path d="M0 730 C220 706 420 742 640 724" stroke={accentColor} strokeWidth="2" fill="none" opacity="0.2" />
        </>
      ) : null}

      {key === 'e2-temple' ? (
        <>
          <path d="M0 560 L240 500 L460 556 L700 508 L940 560 L1180 512 L1400 562 L1600 520 L1600 900 L0 900 Z" fill="#1c231d" opacity="0.9" />
          <path d="M0 700 C320 672 640 712 940 692 C1180 676 1400 704 1600 678 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <g fill="#171a14" stroke={accentColor} strokeWidth="2" strokeOpacity="0.25">
            <path d="M1020 700 L1040 560 H1200 V540 H1300 V560 H1460 L1480 700 Z" />
            <path d="M1100 700 V600 H1180 V560 H1300 V600 H1380 V700 Z" />
            <path d="M1200 700 V600 H1300 V700 Z" fill="#0c0f0b" />
          </g>
          <path d="M1240 540 L1300 500 L1360 540" fill="#1a1e17" />
          <g stroke="#252b22" strokeWidth="10">
            <path d="M1080 700 L1080 620" />
            <path d="M1140 700 L1140 620" />
            <path d="M1380 700 L1380 620" />
            <path d="M1440 700 L1440 620" />
          </g>
          <ellipse cx="1290" cy="712" rx="90" ry="26" fill={accentColor} opacity="0.16" />
          <path d="M1290 700 C1282 680 1290 664 1298 652 C1308 668 1314 682 1306 700 Z" fill={accentColor} opacity="0.6" />
          <g stroke="#2f352a" strokeWidth="3" fill="none" opacity="0.6">
            <path d="M300 720 L300 640 M270 720 L330 720" />
            <path d="M420 716 L420 648 M394 716 L446 716" />
          </g>
        </>
      ) : null}

      <g fill="#e3d5b8" opacity="0.3">
        {[
          [260, 640, 0],
          [420, 580, 1.4],
          [600, 700, 0.8],
          [780, 620, 1.9],
          [960, 700, 1.1],
          [1140, 610, 2.3],
          [1340, 720, 1.6],
          [1500, 640, 0.4],
        ].map(([cx, cy, delay], index) => (
          <circle
            key={index}
            cx={cx}
            cy={cy}
            r={index % 3 === 0 ? 2.2 : 1.5}
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </g>
    </svg>
  );
}
