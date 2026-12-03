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
  const key = `e${eraId}-${chapter}`;

  const sky: Record<string, [string, string]> = {
    'e1-hearth': ['#150f09', '#5b3a21'],
    'e1-river': ['#0c1418', '#2f4b4a'],
    'e1-stars': ['#080b1a', '#23294a'],
    'e2-forge': ['#0b1514', '#4a2a1c'],
    'e2-city': ['#0d1f22', '#3f6660'],
    'e2-temple': ['#141820', '#4c5340'],
    'e3-iron': ['#100e0c', '#4a2f22'],
    'e3-letters': ['#0d1114', '#34494d'],
    'e3-agora': ['#10151a', '#4b5350'],
    'e4-paper': ['#15110d', '#4c3a29'],
    'e4-silk': ['#120f16', '#4a3242'],
    'e4-empire': ['#161310', '#4d3f2c'],
  };
  const ground: Record<string, string> = {
    'e1-hearth': '#2e2116',
    'e1-river': '#1c302c',
    'e1-stars': '#12172b',
    'e2-forge': '#201812',
    'e2-city': '#1d3634',
    'e2-temple': '#2b2b25',
    'e3-iron': '#241c16',
    'e3-letters': '#1d2b2d',
    'e3-agora': '#2b2c27',
    'e4-paper': '#2e2419',
    'e4-silk': '#2a2030',
    'e4-empire': '#30261a',
  };
  const accent: Record<string, string> = {
    'e1-hearth': '#c79a52',
    'e1-river': '#7fa9a2',
    'e1-stars': '#9aa6d6',
    'e2-forge': '#d18a4c',
    'e2-city': '#83b49c',
    'e2-temple': '#c9b071',
    'e3-iron': '#d08a52',
    'e3-letters': '#93b8b4',
    'e3-agora': '#cbb37a',
    'e4-paper': '#d8a24a',
    'e4-silk': '#c98aa0',
    'e4-empire': '#d8b06a',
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

      {(eraId === 1 && chapter === 'stars') ||
      (eraId === 2 && chapter === 'temple') ||
      (eraId === 3 && chapter === 'agora') ||
      (eraId === 4 && chapter === 'empire') ? (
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

      {key === 'e3-iron' ? (
        <>
          <path d="M0 548 L240 476 L470 544 L700 486 L940 550 L1180 492 L1400 554 L1600 516 L1600 900 L0 900 Z" fill="#1b1612" opacity="0.92" />
          <path d="M0 670 C320 640 640 684 940 664 C1180 648 1400 678 1600 650 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <path d="M170 700 C160 636 194 590 260 578 C334 564 374 612 364 684 C362 702 366 716 372 742 L186 742 C182 722 174 712 170 700 Z" fill="#2c2118" />
          <path d="M232 700 C226 660 244 632 276 626 C308 620 328 646 322 686 C320 702 322 716 326 732 L238 732 C236 718 234 708 232 700 Z" fill="#74351d" opacity="0.6" />
          <ellipse cx="278" cy="740" rx="132" ry="42" fill={accentColor} opacity="0.14" />
          <path d="M240 578 L246 520 H330 L336 578" fill="#1d1712" />
          <path d="M286 520 C278 486 290 462 302 448 M306 522 C316 488 306 462 296 446" stroke="#8a6b4a" strokeWidth="3" fill="none" opacity="0.4" />
          <path d="M880 704 L906 668 L982 668 L1008 704 Z" fill="#231b14" />
          <path d="M912 668 L918 632 L974 632 L980 668" fill="#2e241a" />
          <path d="M832 706 L848 690 L900 722" stroke="#4a3826" strokeWidth="4" fill="none" opacity="0.8" />
          <path d="M1160 704 V612 H1210 V566 H1290 V612 H1340 V704 Z" fill="#211a14" />
          <path d="M1240 704 V636 H1300 V704 Z" fill="#120e0a" />
          <g fill="#e0a05c">
            <circle cx="252" cy="486" r="2.4" opacity="0.55" />
            <circle cx="318" cy="452" r="1.8" opacity="0.4" />
            <circle cx="282" cy="418" r="1.5" opacity="0.3" />
            <circle cx="930" cy="600" r="1.6" opacity="0.3" />
          </g>
        </>
      ) : null}

      {key === 'e3-letters' ? (
        <>
          <path d="M0 556 L260 488 L500 552 L740 498 L980 556 L1220 502 L1440 558 L1600 524 L1600 900 L0 900 Z" fill="#172325" opacity="0.92" />
          <path d="M0 690 C320 662 640 704 940 684 C1180 668 1400 696 1600 670 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <g fill="#1a292b" stroke={accentColor} strokeWidth="2" strokeOpacity="0.22">
            <path d="M980 700 V586 H1050 V552 H1130 V586 H1200 V700 Z" />
            <path d="M1060 700 V620 H1120 V700 Z" fill="#0d1718" />
            <path d="M1220 700 V606 H1268 V570 H1318 V606 H1366 V700 Z" />
          </g>
          <path d="M260 700 L280 604 H380 L400 700 Z" fill="#162325" stroke={accentColor} strokeWidth="2" strokeOpacity="0.3" />
          <path d="M300 640 L330 640 M292 664 L344 664 M286 686 L352 686" stroke={accentColor} strokeWidth="2" opacity="0.5" />
          <path d="M320 604 L320 590 M340 604 L340 590" stroke={accentColor} strokeWidth="2" opacity="0.45" />
          <path d="M520 704 V648 H600 V704 Z" fill="#132022" />
          <path d="M540 688 L580 656" stroke={accentColor} strokeWidth="2" opacity="0.35" />
          <ellipse cx="330" cy="712" rx="120" ry="26" fill={accentColor} opacity="0.1" />
          <g fill="#93b8b4" opacity="0.28">
            <circle cx="880" cy="620" r="2" />
            <circle cx="940" cy="588" r="1.6" />
            <circle cx="1010" cy="628" r="1.4" />
          </g>
        </>
      ) : null}

      {key === 'e3-agora' ? (
        <>
          <path d="M0 560 L240 498 L470 558 L720 506 L960 560 L1200 510 L1420 560 L1600 526 L1600 900 L0 900 Z" fill="#1b1e1c" opacity="0.92" />
          <path d="M0 700 C320 672 640 712 940 692 C1180 676 1400 704 1600 678 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <g fill="#252420" stroke={accentColor} strokeWidth="2" strokeOpacity="0.28">
            <path d="M1040 704 V596 H1092 V704 Z" />
            <path d="M1112 704 V580 H1172 V704 Z" />
            <path d="M1192 704 V596 H1244 V704 Z" />
            <path d="M1264 704 V566 H1332 V704 Z" />
            <path d="M1352 704 V596 H1404 V704 Z" />
            <path d="M1020 566 L1188 512 L1356 566 Z" />
          </g>
          <path d="M1020 704 H1440" stroke={accentColor} strokeWidth="2" opacity="0.25" />
          <path d="M1240 704 V640 H1310 V704" fill="#141512" />
          <path d="M180 706 V660 H300 V706 Z" fill="#201f1a" />
          <path d="M200 660 L240 626 L280 660" fill="#2a2820" />
          <path d="M420 710 V676 H520 V710 Z" fill="#1c1b17" />
          <path d="M460 676 L470 644 L480 676" fill={accentColor} fillOpacity="0.25" />
          <g fill="#d0b78a" opacity="0.4">
            <circle cx="360" cy="660" r="6" />
            <path d="M360 666 L360 700 M348 678 L372 678" />
            <circle cx="620" cy="672" r="5" />
            <path d="M620 677 L620 704 M610 687 L630 687" />
            <circle cx="760" cy="664" r="6" />
            <path d="M760 670 L760 702 M748 681 L772 681" />
          </g>
          <ellipse cx="1240" cy="716" rx="160" ry="34" fill={accentColor} opacity="0.12" />
        </>
      ) : null}

      {key === 'e4-paper' ? (
        <>
          <path d="M0 556 L250 492 L470 552 L710 500 L950 556 L1190 504 L1410 558 L1600 522 L1600 900 L0 900 Z" fill="#211a13" opacity="0.92" />
          <path d="M0 680 C320 652 640 694 940 674 C1180 658 1400 686 1600 660 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <path d="M150 704 V622 H330 V704 Z" fill="#2a2118" />
          <path d="M150 622 L240 580 L330 622" fill="#33281c" />
          <path d="M210 704 V648 H270 V704" fill="#120e0a" />
          <g stroke="#9a7a4a" strokeWidth="2" opacity="0.55">
            <path d="M150 640 H330 M150 666 H330" />
          </g>
          <g fill="#efe4c8" opacity="0.5">
            <rect x="360" y="604" width="26" height="70" rx="3" transform="rotate(-4 373 639)" />
            <rect x="398" y="612" width="24" height="66" rx="3" transform="rotate(3 410 645)" />
            <rect x="434" y="600" width="26" height="74" rx="3" transform="rotate(-2 447 637)" />
          </g>
          <ellipse cx="510" cy="696" rx="96" ry="26" fill={accentColor} opacity="0.14" />
          <path d="M470 700 C470 686 486 676 506 676 C526 676 542 686 542 700 Z" fill="#3a2c1c" />
          <path d="M506 676 V700" stroke={accentColor} strokeWidth="2" opacity="0.4" />
          <path d="M1120 704 V620 H1210 V570 H1300 V620 H1390 V704 Z" fill="#241c14" />
          <path d="M1200 704 V650 H1280 V704" fill="#120e0a" />
          <path d="M0 730 C220 708 420 742 640 724" stroke={accentColor} strokeWidth="2" fill="none" opacity="0.18" />
        </>
      ) : null}

      {key === 'e4-silk' ? (
        <>
          <path d="M0 560 C220 520 420 548 640 522 C860 496 1080 540 1300 512 C1440 494 1540 516 1600 508 L1600 900 L0 900 Z" fill="#2a2030" opacity="0.9" />
          <path d="M0 650 C300 620 620 664 920 644 C1160 628 1400 658 1600 632 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <path d="M0 664 C260 636 520 676 780 656 C1040 636 1300 668 1600 638 L1600 900 L0 900 Z" fill="#3a2a38" opacity="0.55" />
          <path d="M1110 704 V610 H1190 V566 H1280 V610 H1360 V704 Z" fill="#1d1722" />
          <path d="M1180 704 V640 H1270 V704" fill="#0d0a10" />
          <path d="M1240 566 L1280 538 L1320 566" fill="#231c29" />
          <g stroke="#c98aa0" strokeWidth="2" opacity="0.28">
            <path d="M1120 620 H1350 M1120 646 H1350" />
          </g>
          <g fill="#1a141d" opacity="0.9">
            <path d="M260 704 L276 666 C266 656 282 644 296 650 C306 654 306 666 300 670 L314 704 Z" />
            <path d="M330 704 L346 668 C336 658 352 646 366 652 C376 656 376 668 370 672 L384 704 Z" />
            <path d="M420 704 L436 670 C426 660 442 648 456 654 C466 658 466 670 460 674 L474 704 Z" />
          </g>
          <g fill="#c98aa0" opacity="0.35">
            <circle cx="286" cy="642" r="3" />
            <circle cx="356" cy="644" r="2.4" />
            <circle cx="446" cy="646" r="2.8" />
          </g>
          <ellipse cx="330" cy="716" rx="150" ry="28" fill={accentColor} opacity="0.1" />
        </>
      ) : null}

      {key === 'e4-empire' ? (
        <>
          <path d="M0 548 L230 486 L460 546 L700 494 L940 550 L1180 498 L1400 552 L1600 514 L1600 900 L0 900 Z" fill="#211b14" opacity="0.92" />
          <path d="M0 690 C320 662 640 702 940 682 C1180 666 1400 694 1600 668 L1600 900 L0 900 Z" fill={`url(#${groundId})`} />
          <g fill="#2a2318" stroke={accentColor} strokeWidth="2" strokeOpacity="0.3">
            <path d="M1000 704 V590 H1080 V548 H1180 V590 H1260 V704 Z" />
            <path d="M1090 704 V624 H1170 V704 Z" fill="#14110c" />
            <path d="M1300 704 V606 H1360 V572 H1420 V606 H1480 V704 Z" />
          </g>
          <path d="M980 704 H1500" stroke={accentColor} strokeWidth="2" opacity="0.25" />
          <path d="M200 704 V632 H240 V604 H280 V632 H320 V704 Z" fill="#221c14" />
          <path d="M220 704 V660 H260 V704 M300 704 V660 H310 V704" fill="#120f0a" />
          <path d="M520 704 V646 H570 V704 Z" fill="#1d1811" />
          <path d="M640 704 V660 H680 V704 Z" fill="#1a1610" />
          <g stroke="#6b5838" strokeWidth="2.5" fill="none" opacity="0.55">
            <path d="M360 718 C500 700 620 724 760 708 C900 692 1020 716 1160 700" />
            <path d="M400 742 C540 724 660 748 800 732" opacity="0.7" />
          </g>
          <path d="M1080 548 L1100 512 L1120 548" fill="#332a1d" />
          <path d="M1340 572 L1360 540 L1380 572" fill="#332a1d" />
          <g fill="#e2c27a" opacity="0.35">
            <circle cx="1100" cy="504" r="2.4" />
            <circle cx="1360" cy="532" r="2" />
            <circle cx="1220" cy="480" r="1.6" />
          </g>
          <ellipse cx="1240" cy="716" rx="180" ry="34" fill={accentColor} opacity="0.12" />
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
