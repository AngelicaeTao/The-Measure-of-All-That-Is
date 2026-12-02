import { useId } from 'react';
import { getEraById } from '../../content/eras';

type Tone = 'camp' | 'river' | 'cave' | 'sky';

export function ChapterBackdrop({ tone, eraId }: { tone: Tone; eraId: number }) {
  const rawId = useId().replace(/:/g, '');
  const id = (name: string) => `${name}-${rawId}`;
  const era = getEraById(eraId);
  const palette = era.palette;

  if (tone === 'cave') {
    return (
      <g>
        <defs>
          <radialGradient id={id('torch')} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F0C078" stopOpacity="0.85" />
            <stop offset="40%" stopColor="#C07A38" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#7A4418" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id('rock')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#231A13" />
            <stop offset="100%" stopColor="#0C0907" />
          </linearGradient>
        </defs>
        <rect width="1600" height="900" fill="#0A0705" />
        <path d="M0 0 H1600 V210 C1450 260 1320 150 1180 210 C1020 280 880 160 700 230 C520 300 360 170 200 250 C120 290 50 250 0 280 Z" fill={`url(#${id('rock')})`} />
        <path d="M0 900 V620 C120 590 210 640 300 610 C420 570 520 630 640 600 C780 565 900 620 1040 590 C1180 560 1300 620 1420 590 C1500 570 1560 600 1600 585 V900 Z" fill="#120D09" />
        <g fill="#0A0705">
          <path d="M180 0 L230 190 L280 0 Z" />
          <path d="M430 0 L470 150 L510 0 Z" />
          <path d="M760 0 L810 210 L860 0 Z" />
          <path d="M1090 0 L1130 160 L1170 0 Z" />
          <path d="M1370 0 L1410 200 L1450 0 Z" />
        </g>
        <ellipse cx="1190" cy="520" rx="300" ry="230" fill={`url(#${id('torch')})`} />
        <g stroke="#6E4A2A" strokeWidth="7" fill="none" opacity="0.9">
          <path d="M1180 610 L1150 520" />
          <path d="M1150 520 L1170 480" />
        </g>
        <g fill="#D89A4C" opacity="0.9">
          <path d="M1170 480 C1150 450 1178 430 1172 402 C1196 424 1206 448 1190 480 Z" />
          <path d="M1172 474 C1160 458 1170 446 1168 432 C1182 444 1188 458 1180 474 Z" fill="#F4D08A" />
        </g>
        {/* 手印与赭红兽形 */}
        <g fill="#9A4A2A" opacity="0.55">
          {[280, 330, 380, 430].map((x, index) => (
            <g key={x} transform={`translate(${x} ${index % 2 === 0 ? 300 : 338}) rotate(${index % 2 === 0 ? -8 : 6})`}>
              <path d="M0 0 C-10 -14 -4 -26 4 -24 C10 -23 12 -12 12 -6 L18 -16 C22 -22 30 -18 28 -10 L24 4 C22 12 14 18 4 18 C-4 18 -8 12 -8 6 Z" />
            </g>
          ))}
        </g>
        <g stroke="#A5502E" strokeWidth="4" fill="none" opacity="0.5">
          <path d="M560 420 C600 370 680 372 720 410 C760 448 740 500 690 512 C640 524 590 500 580 460" />
          <path d="M610 402 L600 370 M660 394 L666 360 M706 414 L724 386" />
          <path d="M620 500 L606 534 M680 506 L694 540" />
        </g>
        <g stroke="#8A6A44" strokeWidth="3" opacity="0.45" fill="none">
          <path d="M350 700 C420 680 470 710 520 690" />
          <path d="M860 720 C900 700 950 728 1000 706" />
        </g>
        <g fill="#EDD9AE" opacity="0.5">
          {[220, 310, 470, 560, 690, 780, 920, 1060, 1320].map((x, index) => (
            <circle key={x} cx={x} cy={250 + (index % 3) * 90} r={1 + (index % 2)} />
          ))}
        </g>
      </g>
    );
  }

  if (tone === 'sky') {
    return (
      <g>
        <defs>
          <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#08101C" />
            <stop offset="55%" stopColor="#152336" />
            <stop offset="100%" stopColor="#2A2A2A" />
          </linearGradient>
          <linearGradient id={id('aurora')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6FA89A" stopOpacity="0" />
            <stop offset="45%" stopColor="#8FC3B0" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#6FA89A" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="1600" height="900" fill={`url(#${id('sky')})`} />
        {Array.from({ length: 110 }, (_, index) => {
          const x = (index * 149 + 37) % 1600;
          const y = (index * 83 + 19) % 560;
          return <circle key={index} cx={x} cy={y} r={index % 7 === 0 ? 2 : index % 3 === 0 ? 1.2 : 0.8} fill="#EBD9AE" opacity={0.18 + (index % 5) * 0.12} />;
        })}
        <path d="M-100 300 C 300 160, 620 340, 980 220 S 1450 180, 1750 300 L1750 0 L-100 0 Z" fill={`url(#${id('aurora')})`} />
        <path d="M-100 380 C 380 260, 640 410, 1020 300 S 1480 260, 1750 380 L1750 120 L-100 120 Z" fill={`url(#${id('aurora')})`} opacity="0.55" />
        <circle cx="1230" cy="200" r="120" fill="#EBD9AE" opacity="0.08" />
        <circle cx="1230" cy="200" r="66" fill="#F1E2C0" opacity="0.85" />
        <circle cx="1206" cy="182" r="10" fill="#D8C49A" opacity="0.5" />
        <circle cx="1252" cy="222" r="7" fill="#D8C49A" opacity="0.4" />
        <path d="M0 650 C 260 600, 450 680, 700 636 S 1180 610, 1600 660 L1600 900 L0 900 Z" fill="#12151A" />
        <path d="M0 710 C 280 670, 520 730, 820 690 S 1300 670, 1600 710 L1600 900 L0 900 Z" fill="#0C0F13" />
        {/* 立石圈 */}
        <g fill="#1B1E20" stroke="#3E3B33" strokeWidth="2">
          {[
            { x: 640, y: 700, h: 150, w: 34 },
            { x: 720, y: 660, h: 190, w: 40 },
            { x: 810, y: 690, h: 150, w: 34 },
            { x: 880, y: 730, h: 110, w: 30 },
            { x: 560, y: 730, h: 100, w: 30 },
          ].map((stone, index) => (
            <rect key={index} x={stone.x} y={stone.y - stone.h} width={stone.w} height={stone.h} rx={6} />
          ))}
          <rect x="700" y="610" width="150" height="22" rx="8" />
        </g>
        <ellipse cx="742" cy="735" rx="120" ry="18" fill="#000" opacity="0.4" />
        <g fill="#C08A48" opacity="0.8">
          <circle cx="430" cy="742" r="3" />
          <circle cx="438" cy="736" r="2" />
          <path d="M430 742 C 426 730 434 722 432 712 C 442 722 444 734 438 742 Z" />
        </g>
        <path d="M300 210 L360 235" stroke="#F1E2C0" strokeWidth="2" opacity="0.7" />
      </g>
    );
  }

  if (tone === 'river') {
    return (
      <g>
        <defs>
          <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2A2E" />
            <stop offset="70%" stopColor="#4D5C52" />
            <stop offset="100%" stopColor="#6B6A54" />
          </linearGradient>
          <linearGradient id={id('water')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3E5B5B" />
            <stop offset="100%" stopColor="#132528" />
          </linearGradient>
          <linearGradient id={id('mist')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9D2C2" stopOpacity="0" />
            <stop offset="100%" stopColor="#C9D2C2" stopOpacity="0.22" />
          </linearGradient>
        </defs>
        <rect width="1600" height="900" fill={`url(#${id('sky')})`} />
        <circle cx="1180" cy="210" r="54" fill="#EBD9AE" opacity="0.5" />
        <circle cx="1180" cy="210" r="90" fill="#EBD9AE" opacity="0.08" />
        <path d="M0 420 L220 300 L360 400 L520 270 L700 410 L900 290 L1080 420 L1280 300 L1480 410 L1600 340 V520 H0 Z" fill="#26332F" opacity="0.75" />
        <path d="M0 500 L260 410 L470 500 L700 390 L960 505 L1200 420 L1420 510 L1600 450 V600 H0 Z" fill="#1C2825" opacity="0.9" />
        <rect y="560" width="1600" height="380" fill={`url(#${id('water')})`} />
        <path d="M0 560 C 300 540, 520 585, 800 565 S 1320 535, 1600 570 L1600 640 C 1300 610, 1080 650, 820 625 S 300 610, 0 640 Z" fill={`url(#${id('mist')})`} />
        <path d="M-40 820 C 300 770, 520 850, 820 790 S 1300 760, 1640 810 L1640 960 L-40 960 Z" fill="#1D3436" opacity="0.85" />
        <g stroke="#8FA9A2" strokeWidth="2" opacity="0.28" fill="none">
          <path d="M80 640 C 260 620, 400 650, 580 632" />
          <path d="M700 690 C 900 670, 1080 700, 1280 680" />
          <path d="M200 760 C 420 738, 600 770, 820 748" />
          <path d="M980 810 C 1180 790, 1360 820, 1540 800" />
          <path d="M1180 210 L1180 560" stroke="#EBD9AE" opacity="0.18" strokeWidth="16" />
        </g>
        {/* 对岸营地炊烟 */}
        <g opacity="0.55">
          <path d="M1240 520 L1270 470 L1300 520 Z" fill="#201C15" />
          <path d="M1260 470 C 1240 430 1270 410 1256 380 C 1286 402 1298 438 1280 470 Z" fill="#B8B3A0" opacity="0.3" />
        </g>
        {/* 芦苇 */}
        <g stroke="#6E7A5C" strokeWidth="3" opacity="0.75">
          {[90, 120, 150, 180, 210, 1420, 1450, 1480, 1510].map((x, index) => (
            <path key={x} d={`M${x} 860 C ${x - 6} 800, ${x + 8} 770, ${x} ${720 + (index % 3) * 24}`} fill="none" />
          ))}
        </g>
        {/* 独木舟与倒影 */}
        <g transform="translate(1010 720)">
          <ellipse cx="0" cy="28" rx="130" ry="12" fill="#0B1314" opacity="0.5" />
          <path d="M-120 0 C -70 38, 70 38, 120 0 C 80 20, -80 20, -120 0 Z" fill="#2C2118" />
          <path d="M-120 0 C -70 -18, 70 -18, 120 0" fill="none" stroke="#6B4E32" strokeWidth="4" />
          <path d="M-20 -10 L-4 -58 L10 -10" fill="none" stroke="#3A2A1C" strokeWidth="3" />
        </g>
        <g stroke="#D8C8A0" strokeWidth="1.5" opacity="0.35" fill="none">
          <path d="M1040 760 C 1080 752, 1120 768, 1160 760" />
          <path d="M980 780 C 1010 774, 1040 786, 1070 780" />
        </g>
        <g fill="#101A1B" opacity="0.85">
          <path d="M250 690 C 258 676 270 676 278 690 L270 694 L258 694 Z" />
          <path d="M340 700 C 348 686 360 686 368 700 L360 704 L348 704 Z" />
        </g>
      </g>
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="62%" stopColor="#7A5530" />
          <stop offset="100%" stopColor="#3A2A1D" />
        </linearGradient>
        <linearGradient id={id('ground')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3A2A1B" />
          <stop offset="100%" stopColor="#17100A" />
        </linearGradient>
        <radialGradient id={id('fire')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F7C878" stopOpacity="0.8" />
          <stop offset="45%" stopColor="#C8803A" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#7A4418" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id('sky')})`} />
      <circle cx="1210" cy="170" r="58" fill="#F1DDB0" opacity="0.55" />
      <circle cx="1210" cy="170" r="110" fill="#F1DDB0" opacity="0.08" />
      <g fill="#EBD9AE" opacity="0.5">
        {[120, 260, 420, 560, 760, 900, 1080, 1380].map((x, index) => (
          <circle key={x} cx={x} cy={70 + (index % 3) * 40} r={index % 2 ? 1.2 : 1.8} />
        ))}
      </g>
      <path d="M0 470 L220 330 L380 440 L560 300 L760 450 L960 320 L1160 450 L1360 340 L1600 460 V640 H0 Z" fill="#2A2118" opacity="0.9" />
      <path d="M0 560 L280 450 L470 560 L700 430 L940 570 L1180 460 L1400 570 L1600 490 V700 H0 Z" fill="#221A12" />
      <rect y="620" width="1600" height="280" fill={`url(#${id('ground')})`} />
      {/* 远树 */}
      <g fill="#15100B">
        {[150, 230, 310, 1320, 1400, 1480].map((x, index) => (
          <g key={x} transform={`translate(${x} ${560 + (index % 2) * 18})`}>
            <rect x="-5" y="0" width="10" height={70 + (index % 3) * 16} />
            <path d="M0 -40 C -34 -14 -30 26 0 34 C 30 26 34 -14 0 -40 Z" />
          </g>
        ))}
      </g>
      {/* 帐篷 */}
      <g>
        {[
          { x: 430, y: 660, s: 1 },
          { x: 1080, y: 650, s: 0.85 },
          { x: 1240, y: 690, s: 0.7 },
        ].map((tent, index) => (
          <g key={index} transform={`translate(${tent.x} ${tent.y}) scale(${tent.s})`}>
            <path d="M-90 0 L0 -150 L90 0 Z" fill="#2A1C12" stroke="#5A4026" strokeWidth="3" />
            <path d="M-24 0 L0 -48 L24 0 Z" fill="#C8873E" opacity="0.55" />
            <path d="M0 -150 L0 -178" stroke="#1A120C" strokeWidth="4" />
            <path d="M-90 0 L-118 18 M90 0 L118 18" stroke="#1A120C" strokeWidth="3" />
          </g>
        ))}
      </g>
      {/* 火与人群 */}
      <ellipse cx="760" cy="760" rx="250" ry="150" fill={`url(#${id('fire')})`} />
      <g>
        <ellipse cx="760" cy="768" rx="76" ry="18" fill="#0D0906" opacity="0.6" />
        <g fill="#3A2414">
          <path d="M700 770 L820 752 L826 766 L706 784 Z" />
          <path d="M704 756 L824 774 L818 786 L698 768 Z" />
        </g>
        <path d="M760 748 C 724 712 760 678 748 640 C 790 672 806 712 782 748 Z" fill="#D98A3E" />
        <path d="M760 744 C 740 720 760 700 754 678 C 778 698 786 722 772 744 Z" fill="#F6CE86" />
        <path d="M758 738 C 748 724 760 714 756 702 C 770 714 774 728 766 738 Z" fill="#FFF0C6" />
      </g>
      <g fill="#12100C">
        {[
          { x: 650, y: 760, h: 74, pose: 'stand' },
          { x: 706, y: 790, h: 58, pose: 'sit' },
          { x: 845, y: 788, h: 60, pose: 'sit' },
          { x: 900, y: 756, h: 72, pose: 'stand' },
          { x: 810, y: 800, h: 54, pose: 'sit' },
          { x: 960, y: 764, h: 66, pose: 'stand' },
        ].map((person, index) => (
          <g key={index} transform={`translate(${person.x} ${person.y})`}>
            <circle cx="0" cy={-person.h} r="11" />
            <path d={`M-10 ${-person.h + 12} C -14 ${-person.h / 2} -12 ${-6} -8 0 L 8 0 C 12 ${-6} 14 ${-person.h / 2} 10 ${-person.h + 12} Z`} />
            {person.pose === 'stand' ? (
              <path d={`M-4 -4 L -10 8 M4 -4 L 10 8`} stroke="#12100C" strokeWidth="6" />
            ) : (
              <path d={`M-10 ${-person.h / 3} C -26 ${-person.h / 4} -28 0 -18 2`} stroke="#12100C" strokeWidth="7" fill="none" />
            )}
          </g>
        ))}
      </g>
      {/* 晾晒架与陶罐 */}
      <g stroke="#4A3220" strokeWidth="3" opacity="0.9">
        <path d="M1020 720 L1020 630 M1120 720 L1120 630 M1006 636 L1134 636" fill="none" />
        <path d="M1040 636 L1040 690 M1070 636 L1070 704 M1100 636 L1100 684" />
      </g>
      <g fill="#5A3A24">
        <path d="M360 760 C 344 744 348 720 366 714 C 384 720 388 744 372 760 Z" />
        <ellipse cx="366" cy="716" rx="11" ry="5" fill="#7A5434" />
      </g>
      <g stroke="#3E2C1A" strokeWidth="2" opacity="0.5">
        <path d="M80 820 C 120 800 150 820 190 806" />
        <path d="M1300 840 C 1340 820 1380 842 1420 826" />
        <path d="M600 860 C 640 844 680 866 720 850" />
      </g>
    </g>
  );
}
