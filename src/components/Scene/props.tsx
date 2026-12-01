import type { ReactElement } from 'react';

export type SceneArtProps = {
  lit?: boolean;
};

const ink = '#E3D5B8';
const paper = '#F4ECDA';
const gold = '#B08A4A';
const goldLight = '#D9BD82';
const rust = '#8C2F1B';
const patina = '#4F7A6A';
const dark = '#3A322A';

const base = {
  stroke: ink,
  strokeWidth: 4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function Fire({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-52 0 L52 0" />
      <path d="M-42 8 L42 -4" opacity="0.8" />
      <g className="flame" stroke="none">
        <path
          d="M0 -2 C-26 -28 -22 -56 -4 -78 C-2 -58 12 -50 14 -30 C26 -42 30 -22 20 -2 Z"
          fill={rust}
          fillOpacity="0.85"
        />
        <path
          d="M0 -10 C-12 -28 -8 -44 0 -58 C4 -42 12 -36 12 -22 C18 -30 20 -16 14 -8 Z"
          fill={gold}
          fillOpacity="0.95"
        />
        {lit ? (
          <path
            d="M-10 -38 C-18 -58 -2 -72 2 -92 C10 -70 22 -58 16 -36 Z"
            fill={goldLight}
            fillOpacity="0.9"
          />
        ) : null}
      </g>
      <circle cx="-32" cy="-58" r="2.4" fill={gold} stroke="none" className="spark" />
      <circle cx="30" cy="-46" r="1.8" fill={goldLight} stroke="none" className="spark" />
      <circle cx="16" cy="-72" r="1.4" fill={goldLight} stroke="none" className="spark" />
    </g>
  );
}

function StoneTools({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-52 0 L8 -58" />
      <path d="M-2 -62 C10 -72 24 -68 30 -56 C20 -46 6 -44 -4 -50 Z" fill={dark} fillOpacity="0.35" />
      <path d="M-32 4 L-10 4 L-14 -14 L-38 -14 Z" fill={dark} fillOpacity="0.22" />
      <path d="M6 2 L32 2 L28 -12 L2 -12 Z" fill={dark} fillOpacity="0.28" />
      <path d="M30 0 L52 0 L48 -16 L22 -16 Z" fill={dark} fillOpacity="0.2" />
      {lit ? (
        <path d="M30 -58 L44 -64 M32 -50 L46 -50" opacity="0.75" />
      ) : null}
      <path d="M-58 6 L58 6" opacity="0.35" />
    </g>
  );
}

function TallyBone(_props: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path
        d="M-50 -34 C-62 -44 -54 -60 -40 -52 L40 -8 C54 0 46 16 32 8 Z"
        fill={paper}
        fillOpacity="0.72"
      />
      <path d="M-34 -42 L-24 -34" />
      <path d="M-26 -30 L-16 -22" />
      <path d="M-16 -18 L-6 -10" />
      <path d="M-4 -8 L6 0" />
      <path d="M8 4 L18 12" opacity="0.6" />
      <path d="M-46 -30 L-40 -22" opacity="0.5" />
      <path d="M-58 10 L58 10" opacity="0.3" />
    </g>
  );
}

function MoonStones({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-62 0 L-54 -86 L-30 -88 L-22 0 Z" fill={dark} fillOpacity="0.28" />
      <path d="M-12 0 L-4 -112 L24 -114 L32 0 Z" fill={dark} fillOpacity="0.34" />
      <path d="M42 0 L50 -68 L72 -70 L80 0 Z" fill={dark} fillOpacity="0.24" />
      <path
        d="M18 -148 A24 24 0 1 0 18 -100 A19 19 0 1 1 18 -148Z"
        fill={paper}
        fillOpacity="0.8"
        stroke={gold}
      />
      {lit ? <circle cx="8" cy="-124" r="34" stroke={gold} opacity="0.5" /> : null}
      <circle cx="-86" cy="-126" r="2.4" fill={gold} stroke="none" />
      <circle cx="86" cy="-112" r="1.8" fill={gold} stroke="none" />
      <circle cx="46" cy="-154" r="1.6" fill={gold} stroke="none" />
      <path d="M-92 8 L92 8" opacity="0.32" />
    </g>
  );
}

function PotsHerbs(_props: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path
        d="M-34 -44 C-34 -20 -26 -4 0 -4 C26 -4 34 -20 34 -44 Z"
        fill={rust}
        fillOpacity="0.28"
      />
      <path d="M-38 -44 L38 -44" />
      <path d="M-28 -52 C-18 -48 18 -48 28 -52" opacity="0.5" />
      <path d="M0 -54 C0 -76 -8 -86 -20 -94" />
      <path d="M-4 -70 C-18 -74 -26 -82 -30 -92" />
      <path d="M4 -66 C18 -70 26 -78 30 -88" />
      <path d="M-30 -92 C-38 -96 -40 -102 -38 -108 C-30 -104 -28 -98 -30 -92Z" fill={patina} fillOpacity="0.65" />
      <path d="M30 -88 C38 -92 40 -98 38 -104 C30 -100 28 -94 30 -88Z" fill={patina} fillOpacity="0.65" />
      <path d="M-52 4 L52 4" opacity="0.32" />
    </g>
  );
}

function Hides(_props: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path
        d="M-58 -28 C-40 -52 40 -52 58 -28 L46 4 C24 18 -24 18 -46 4 Z"
        fill={paper}
        fillOpacity="0.42"
      />
      <path d="M-58 -28 L-62 -56 M58 -28 L62 -56" />
      <path d="M-46 4 L-50 20 M46 4 L50 20" />
      <path d="M-40 -34 C-18 -44 18 -44 40 -34" strokeDasharray="3 7" opacity="0.8" />
      <path d="M-40 -20 C-18 -30 18 -30 40 -20" strokeDasharray="3 7" opacity="0.5" />
      <path d="M-46 44 L46 44" opacity="0.25" />
    </g>
  );
}

function BowTrap(_props: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-64 -8 C-82 -44 -50 -90 -10 -102" />
      <path d="M-64 -8 L-10 -102" strokeDasharray="2 6" opacity="0.65" />
      <path d="M-38 -55 L12 -55" />
      <path d="M12 -55 L2 -62 M12 -55 L2 -48" />
      <path d="M24 0 L70 0 L58 -26 L36 -26 Z" fill={dark} fillOpacity="0.18" />
      <path d="M30 -6 L64 -20 M30 -20 L64 -6" opacity="0.55" />
      <path d="M-74 8 L74 8" opacity="0.3" />
    </g>
  );
}

function Canoe(_props: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path
        d="M-78 -20 C-46 8 46 8 78 -20 C58 28 -58 28 -78 -20 Z"
        fill={dark}
        fillOpacity="0.38"
      />
      <path d="M-58 -12 C-30 2 30 2 58 -12" opacity="0.7" />
      <path d="M18 -76 L44 -18" />
      <path d="M36 -82 L28 -72 L48 -64 Z" fill={paper} fillOpacity="0.6" />
      <path d="M-92 24 C-68 16 -44 32 -20 24 C4 16 28 32 52 24 C70 18 84 24 94 22" opacity="0.5" />
    </g>
  );
}

function CavePainting(_props: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path
        d="M-84 -60 C-64 -100 60 -104 86 -60 L74 30 C36 44 -50 42 -78 28 Z"
        fill="#6B5840"
        fillOpacity="0.28"
        stroke="#4A3B29"
      />
      <g stroke={rust} strokeWidth={4} fill="none" opacity="0.9">
        <path d="M-38 -20 C-24 -40 12 -44 28 -28 C38 -18 34 4 22 6 L16 22 M-10 6 L-16 22" />
        <path d="M-36 -22 C-48 -34 -38 -46 -28 -40" />
        <path d="M28 -28 C40 -38 50 -28 44 -18" />
        <path d="M-30 -10 C-18 -16 -4 -16 6 -10" opacity="0.6" />
        <path d="M-58 8 C-50 -4 -42 8 -34 8 C-26 8 -18 -4 -10 8" opacity="0.7" />
      </g>
      <path d="M44 6 C48 -2 56 -2 60 6 C56 12 48 12 44 6 Z" fill={rust} fillOpacity="0.3" stroke={rust} />
      <path d="M-86 34 L86 34" opacity="0.25" />
    </g>
  );
}

function BurialMound(_props: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-76 0 C-54 -42 54 -42 76 0" fill={dark} fillOpacity="0.22" />
      <path d="M0 0 L0 -54" />
      <path d="M0 -52 L18 -58" />
      <path d="M0 -36 L-18 -42" opacity="0.65" />
      <path d="M-64 12 L64 12" opacity="0.35" />
      <circle cx="-34" cy="-6" r="4" fill={gold} fillOpacity="0.5" />
      <circle cx="30" cy="-4" r="3" fill={gold} fillOpacity="0.4" />
      <path d="M-34 -6 L-34 -16 M30 -4 L30 -14" opacity="0.5" />
    </g>
  );
}

function BoneFlute(_props: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <rect
        x="-62"
        y="-46"
        width="118"
        height="18"
        rx="9"
        fill={paper}
        fillOpacity="0.72"
        transform="rotate(-8 0 -38)"
      />
      <circle cx="-38" cy="-40" r="3" fill={ink} />
      <circle cx="-22" cy="-42" r="3" fill={ink} />
      <circle cx="-6" cy="-44" r="3" fill={ink} />
      <circle cx="10" cy="-46" r="3" fill={ink} />
      <circle cx="26" cy="-48" r="3" fill={ink} />
      <path d="M48 -54 C58 -66 58 -76 54 -86" opacity="0.6" />
      <path d="M64 -46 C74 -58 74 -68 70 -78" opacity="0.4" />
      <circle cx="58" cy="-30" r="3" fill={gold} stroke="none" opacity="0.6" />
      <path d="M-72 12 L72 12" opacity="0.25" />
    </g>
  );
}

function CrowdGoods({ lit }: SceneArtProps): ReactElement {
  const figure = (x: number, headY: number) => (
    <g key={x}>
      <circle cx={x} cy={headY} r="9" fill={paper} fillOpacity="0.7" />
      <path d={`M${x} ${headY + 9} L${x} ${headY + 40}`} />
      <path d={`M${x - 12} ${headY + 20} L${x + 12} ${headY + 18}`} />
      <path d={`M${x} ${headY + 40} L${x - 10} ${headY + 58} M${x} ${headY + 40} L${x + 10} ${headY + 58}`} />
    </g>
  );
  return (
    <g {...base}>
      {figure(-50, -72)}
      {figure(0, -84)}
      {figure(50, -70)}
      {lit ? figure(-25, -96) : null}
      {lit ? figure(28, -98) : null}
      <path d="M-70 0 L70 0" opacity="0.3" />
      <path d="M-24 -6 L-12 -24 L12 -24 L24 -6 Z" fill={rust} fillOpacity="0.25" />
      <path d="M-6 -24 L-6 -36 M6 -24 L6 -36" opacity="0.5" />
      <circle cx="66" cy="-12" r="8" fill={gold} fillOpacity="0.25" />
    </g>
  );
}

function TotemMask({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-18 0 L-12 -132 L12 -132 L18 0" fill={dark} fillOpacity="0.35" />
      <path d="M-30 -104 L-58 -116 L-64 -96 L-36 -86" fill={dark} fillOpacity="0.18" />
      <path d="M30 -104 L58 -116 L64 -96 L36 -86" fill={dark} fillOpacity="0.18" />
      <path
        d="M0 -124 C22 -124 30 -106 28 -86 C26 -64 16 -52 0 -52 C-16 -52 -26 -64 -28 -86 C-30 -106 -22 -124 0 -124Z"
        fill={paper}
        fillOpacity="0.42"
      />
      <circle cx="-10" cy="-94" r="3" fill={ink} />
      <circle cx="10" cy="-94" r="3" fill={ink} />
      <path d="M-6 -78 L6 -78" />
      <path d="M0 -70 L-4 -62 L4 -62" />
      {lit ? (
        <path d="M-20 -138 L-8 -150 L0 -140 L8 -150 L20 -138" stroke={gold} />
      ) : null}
      <path d="M-34 4 L34 4" opacity="0.32" />
    </g>
  );
}

function AltarDance({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-48 0 L48 0 L40 -22 L-40 -22 Z" fill={dark} fillOpacity="0.35" />
      <path d="M-34 -22 L-28 -44 L28 -44 L34 -22" />
      <path d="M-26 -44 L0 -72 L26 -44" fill={rust} fillOpacity="0.2" />
      <g className="flame" stroke="none">
        <path d="M0 -46 C-10 -62 -4 -76 0 -90 C8 -72 14 -62 8 -46 Z" fill={rust} fillOpacity="0.8" />
        {lit ? (
          <path d="M-4 -62 C-12 -80 2 -94 4 -108 C12 -88 18 -76 10 -58 Z" fill={gold} fillOpacity="0.75" />
        ) : null}
      </g>
      <circle cx="-64" cy="-54" r="8" fill={paper} fillOpacity="0.55" />
      <path d="M-64 -46 L-64 -18 M-76 -36 L-52 -36 M-64 -18 L-74 0 M-64 -18 L-54 0" />
      <circle cx="62" cy="-50" r="8" fill={paper} fillOpacity="0.55" />
      <path d="M62 -42 L62 -14 M50 -32 L74 -32 M62 -14 L52 4 M62 -14 L72 4" />
      {lit ? (
        <>
          <circle cx="-92" cy="-44" r="7" fill={paper} fillOpacity="0.45" />
          <path d="M-92 -37 L-92 -14 M-102 -28 L-82 -28" />
        </>
      ) : null}
      <path d="M-80 8 L80 8" opacity="0.3" />
    </g>
  );
}

export const SCENE_ART: Record<
  string,
  (props: SceneArtProps) => ReactElement
> = {
  fire: Fire,
  stoneTools: StoneTools,
  tallyBone: TallyBone,
  moonStones: MoonStones,
  potsHerbs: PotsHerbs,
  hides: Hides,
  bowTrap: BowTrap,
  canoe: Canoe,
  cavePainting: CavePainting,
  burialMound: BurialMound,
  boneFlute: BoneFlute,
  crowdGoods: CrowdGoods,
  totemMask: TotemMask,
  altarDance: AltarDance,
};
