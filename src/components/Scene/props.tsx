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

function Furnace({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-54 0 L54 0" />
      <path d="M-46 0 C-52 -46 -34 -78 0 -92 C34 -78 52 -46 46 0 Z" fill={dark} fillOpacity="0.42" />
      <path d="M-14 0 C-18 -22 -12 -34 0 -40 C12 -34 18 -22 14 0 Z" fill={rust} fillOpacity="0.5" />
      <path d="M-6 0 C-8 -14 -4 -22 0 -26 C4 -22 8 -14 6 0 Z" fill={gold} fillOpacity={lit ? 0.95 : 0.55} />
      <path d="M-36 -96 L-28 -112 M-8 -102 L-4 -122 M22 -96 L18 -116" stroke={gold} strokeOpacity="0.5" />
      {lit ? (
        <>
          <circle cx="-12" cy="-116" r="3" fill={goldLight} stroke="none" className="spark" />
          <circle cx="14" cy="-132" r="2.4" fill={goldLight} stroke="none" className="spark" />
        </>
      ) : null}
    </g>
  );
}

function Wheel({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <circle cx="0" cy="-44" r="42" fill={dark} fillOpacity="0.2" />
      <circle cx="0" cy="-44" r="42" />
      <circle cx="0" cy="-44" r="8" fill={gold} fillOpacity={lit ? 0.7 : 0.35} />
      <path d="M0 -86 L0 -2 M-42 -44 L42 -44 M-30 -74 L30 -14 M30 -74 L-30 -14" strokeWidth="2.6" opacity="0.85" />
      <path d="M-52 0 L52 0" opacity="0.5" />
    </g>
  );
}

function Tablet({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-40 0 L-36 -84 C-14 -94 14 -94 36 -84 L40 0 Z" fill={dark} fillOpacity="0.35" />
      <path d="M-24 -68 L-24 -20 M-12 -72 L-12 -16 M0 -74 L0 -18 M12 -72 L12 -16 M24 -68 L24 -22" strokeWidth="2.2" opacity="0.8" />
      <path d="M-20 -56 L-8 -56 M-4 -52 L16 -52 M-20 -40 L4 -40 M8 -36 L22 -36 M-20 -26 L-4 -26" strokeWidth="2" opacity="0.6" />
      {lit ? <circle cx="0" cy="-88" r="4" fill={goldLight} stroke="none" /> : null}
    </g>
  );
}

function Gate({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-70 0 L70 0" />
      <path d="M-64 0 L-64 -92 L-40 -104 L-16 -92 L-16 0" fill={dark} fillOpacity="0.4" />
      <path d="M64 0 L64 -92 L40 -104 L16 -92 L16 0" fill={dark} fillOpacity="0.4" />
      <path d="M-16 -74 L16 -74 L16 0 L-16 0 Z" fill={dark} fillOpacity="0.55" />
      <path d="M-16 -92 L16 -92" strokeWidth="6" />
      <path d="M-52 -58 L-28 -58 M28 -58 L52 -58" opacity="0.55" />
      <path d="M-6 -40 L6 -40 M-6 -26 L6 -26" opacity="0.7" />
      {lit ? <path d="M0 -104 L0 -122 M-8 -114 L8 -114" stroke={gold} /> : null}
    </g>
  );
}

function CalendarStone({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-30 0 L-26 -108 C-10 -118 10 -118 26 -108 L30 0 Z" fill={dark} fillOpacity="0.36" />
      <circle cx="0" cy="-76" r="18" strokeWidth="3" opacity="0.9" />
      <path d="M-20 -46 L20 -46 M-20 -38 L20 -38 M-20 -30 L20 -30" strokeWidth="2" opacity="0.6" />
      <path d="M0 -94 L0 -122" stroke={gold} strokeWidth="3" opacity={lit ? 0.9 : 0.5} />
      <path d="M-46 0 L46 0" opacity="0.5" />
    </g>
  );
}

function Well({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-46 0 C-46 -22 -24 -32 0 -32 C24 -32 46 -22 46 0 Z" fill={dark} fillOpacity="0.4" />
      <path d="M-46 0 C-46 -22 -24 -32 0 -32 C24 -32 46 -22 46 0" />
      <path d="M-34 -34 L-34 -78 L34 -78 L34 -34" strokeWidth="3" opacity="0.9" />
      <path d="M-40 -78 L0 -96 L40 -78" fill={dark} fillOpacity="0.3" />
      <path d="M0 -78 L0 -40" strokeWidth="2" opacity={lit ? 0.9 : 0.5} />
      <path d="M-8 -44 L8 -44" strokeWidth="2" opacity="0.7" />
    </g>
  );
}

function Plow({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-56 0 L56 0" opacity="0.55" />
      <path d="M-48 -6 L20 -58" strokeWidth="5" />
      <path d="M20 -58 L44 -34" strokeWidth="5" />
      <path d="M36 -30 L52 -14 L34 -8 Z" fill={gold} fillOpacity={lit ? 0.65 : 0.4} />
      <path d="M-44 -14 L-24 -30" strokeWidth="2.4" opacity="0.7" />
      <path d="M-12 -62 L-4 -76 M8 -70 L16 -84" strokeWidth="2" opacity="0.5" />
    </g>
  );
}

function Stele({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-30 0 L-28 -96 C-12 -108 12 -108 28 -96 L30 0 Z" fill={dark} fillOpacity="0.38" />
      <path d="M-14 -80 L-14 -12 M-4 -84 L-4 -12 M6 -82 L6 -12 M16 -78 L16 -12" strokeWidth="2" opacity="0.55" />
      <path d="M-18 -64 L18 -64 M-18 -48 L18 -48 M-18 -32 L18 -32" strokeWidth="2" opacity="0.5" />
      <circle cx="0" cy="-92" r="5" fill={gold} fillOpacity={lit ? 0.8 : 0.45} stroke="none" />
      <path d="M-42 0 L42 0" opacity="0.45" />
    </g>
  );
}

function Caravan({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-60 0 L60 0" opacity="0.5" />
      <g opacity="0.95">
        <path d="M-46 0 L-40 -20 C-46 -28 -34 -40 -22 -36 C-14 -34 -12 -22 -16 -16 L-12 0" />
        <path d="M-40 -20 C-44 -34 -32 -46 -22 -40" />
        <path d="M-34 -4 L-34 0 M-22 -4 L-22 0" strokeWidth="2.6" />
      </g>
      <g opacity="0.9">
        <path d="M14 0 L20 -18 C14 -28 28 -38 40 -34 C48 -32 50 -20 46 -14 L50 0" />
        <path d="M20 -18 C16 -34 28 -44 38 -38" />
        <path d="M26 -4 L26 0 M40 -4 L40 0" strokeWidth="2.6" />
      </g>
      <rect x="-6" y="-26" width="12" height="12" rx="2" fill={gold} fillOpacity={lit ? 0.55 : 0.3} />
      <path d="M-2 -26 L-4 -34 M4 -26 L6 -34" strokeWidth="2" opacity="0.5" />
    </g>
  );
}

function IronForge({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-56 0 L56 0" />
      <path d="M-46 0 C-52 -40 -30 -70 0 -82 C30 -70 52 -40 46 0 Z" fill={dark} fillOpacity="0.45" />
      <path d="M-14 0 C-18 -20 -10 -32 0 -38 C10 -32 18 -20 14 0 Z" fill={rust} fillOpacity="0.45" />
      <path d="M-6 0 C-8 -12 -4 -20 0 -24 C4 -20 8 -12 6 0 Z" fill={gold} fillOpacity={lit ? 0.95 : 0.55} />
      <path d="M40 8 L64 8 L70 -12 L34 -12 Z" fill={dark} fillOpacity="0.5" />
      <path d="M44 -12 L52 -30 L62 -26 L56 -8" fill={dark} fillOpacity="0.3" />
      <path d="M74 -44 L64 -14" strokeWidth="5" />
      <path d="M72 -52 L82 -46 L76 -36 L66 -42 Z" fill={dark} fillOpacity="0.35" />
      {lit ? (
        <>
          <circle cx="-8" cy="-96" r="3" fill={goldLight} stroke="none" className="spark" />
          <circle cx="18" cy="-108" r="2.2" fill={goldLight} stroke="none" className="spark" />
          <path d="M-44 14 L44 14" opacity="0.4" />
        </>
      ) : null}
    </g>
  );
}

function IronPlow({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-60 0 L60 0" opacity="0.5" />
      <path d="M-48 -6 L16 -60" strokeWidth="5" />
      <path d="M16 -60 L44 -34" strokeWidth="5" />
      <path d="M36 -28 L56 -10 L32 -4 Z" fill={gold} fillOpacity={lit ? 0.7 : 0.4} />
      <path d="M-40 -14 L-20 -32" strokeWidth="2.4" opacity="0.7" />
      <path d="M-14 -64 L-6 -78 M8 -72 L16 -86" strokeWidth="2" opacity="0.45" />
      <path d="M-58 8 C-40 4 -24 10 -8 6" opacity="0.3" strokeDasharray="3 6" />
    </g>
  );
}

function Chariot({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <circle cx="-26" cy="-32" r="38" />
      <circle cx="-26" cy="-32" r="7" fill={gold} fillOpacity={lit ? 0.7 : 0.35} />
      <path d="M-26 -70 L-26 6 M-64 -32 L12 -32 M-53 -59 L1 -5 M1 -59 L-53 -5" strokeWidth="2.2" opacity="0.85" />
      <path d="M10 -44 L40 -52 L48 -30 L18 -22 Z" fill={dark} fillOpacity="0.35" />
      <path d="M44 -52 L66 -40 L74 -14" strokeWidth="4" />
      <path d="M12 -18 L58 -10" opacity="0.5" />
      <path d="M-72 6 L72 6" opacity="0.45" />
      <circle cx="72" cy="-12" r="3" fill={gold} stroke="none" opacity="0.5" />
    </g>
  );
}

function Aqueduct({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-88 12 L88 12" opacity="0.5" />
      <path d="M-78 12 V-40 H-52 V12 M-44 12 V-40 H-18 V12 M-10 12 V-40 H16 V12 M24 12 V-40 H50 V12 M58 12 V-40 H84 V12" fill={dark} fillOpacity="0.32" />
      <path d="M-78 -40 H84" />
      <path d="M-78 -52 H84" strokeWidth="3" opacity="0.8" />
      <path d="M-64 -40 A12 12 0 0 1 -40 -40" opacity="0.45" />
      <path d="M-30 -40 A12 12 0 0 1 -6 -40" opacity="0.45" />
      <path d="M4 -40 A12 12 0 0 1 28 -40" opacity="0.45" />
      <path d="M38 -40 A12 12 0 0 1 62 -40" opacity="0.45" />
      <path d="M-76 -52 C-56 -60 -36 -50 -16 -54 C4 -58 24 -50 44 -54 C60 -57 72 -52 82 -54" stroke={gold} strokeOpacity={lit ? 0.6 : 0.35} />
    </g>
  );
}

function AlphabetStone({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-34 0 L-32 -92 C-14 -104 14 -104 32 -92 L34 0 Z" fill={dark} fillOpacity="0.4" />
      <path d="M-18 -76 L-8 -48 M-2 -76 L-12 -48 M-15 -58 L-4 -58" strokeWidth="2.4" opacity="0.85" />
      <path d="M6 -76 L16 -48 M16 -76 L6 -48" strokeWidth="2.4" opacity="0.7" />
      <path d="M-18 -38 L-6 -38 M2 -38 L18 -38 M-18 -28 L10 -28" strokeWidth="2" opacity="0.55" />
      <path d="M-48 0 L48 0" opacity="0.45" />
      {lit ? <circle cx="0" cy="-98" r="4" fill={goldLight} stroke="none" /> : null}
    </g>
  );
}

function CoinMarket({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-66 10 L66 10" opacity="0.5" />
      <path d="M-58 10 V-26 H58 V10" fill={dark} fillOpacity="0.28" />
      <path d="M-66 -26 H66 M-58 -26 L-44 -54 H44 L58 -26" fill={dark} fillOpacity="0.22" />
      <path d="M-26 -54 V-72 M26 -54 V-72" strokeWidth="3" opacity="0.6" />
      <circle cx="-16" cy="-10" r="9" fill={gold} fillOpacity={lit ? 0.6 : 0.35} stroke={gold} />
      <circle cx="6" cy="-12" r="8" fill={gold} fillOpacity={lit ? 0.5 : 0.3} stroke={gold} />
      <circle cx="26" cy="-8" r="7" fill={gold} fillOpacity={lit ? 0.45 : 0.26} stroke={gold} />
      <path d="M-24 -18 L-8 -18 M-2 -20 L14 -20" opacity="0.35" />
      <path d="M-40 10 L-40 -6 M40 10 L40 -6" strokeWidth="2" opacity="0.4" />
    </g>
  );
}

function Library({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-62 10 L62 10" opacity="0.5" />
      <path d="M-56 10 V-80 H56 V10" fill={dark} fillOpacity="0.3" />
      <path d="M-56 -80 L0 -98 L56 -80" />
      <path d="M-44 -60 H-8 M-44 -48 H-8 M-44 -36 H-8" strokeWidth="2.2" opacity="0.6" />
      <path d="M8 -60 H44 M8 -48 H44 M8 -36 H44" strokeWidth="2.2" opacity="0.6" />
      <rect x="-18" y="-24" width="36" height="10" rx="4" fill={gold} fillOpacity={lit ? 0.5 : 0.28} />
      <rect x="-14" y="-10" width="28" height="8" rx="4" fill={gold} fillOpacity={lit ? 0.4 : 0.2} />
      <path d="M0 -24 V-10" strokeWidth="2" opacity="0.5" />
    </g>
  );
}

function Academy({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-72 12 L72 12" opacity="0.5" />
      <path d="M-64 12 V-36 H-46 V12 M-36 12 V-36 H-18 V12 M-8 12 V-36 H10 V12 M20 12 V-36 H38 V12 M48 12 V-36 H66 V12" fill={dark} fillOpacity="0.3" />
      <path d="M-72 -36 H72" />
      <path d="M-64 -36 L0 -66 L64 -36 Z" fill={dark} fillOpacity="0.32" />
      <path d="M-36 -66 V-78 M0 -66 V-84 M36 -66 V-78" strokeWidth="2" opacity="0.5" />
      <path d="M-22 12 V-16 H22 V12" fill={dark} fillOpacity="0.2" />
      {lit ? <circle cx="0" cy="-88" r="5" fill={goldLight} stroke="none" /> : null}
    </g>
  );
}

function PaperMill({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-64 10 L64 10" opacity="0.5" />
      <path d="M-58 10 V-44 H-10 V10" fill={dark} fillOpacity="0.3" />
      <path d="M-58 -44 L-34 -60 L-10 -44" fill={dark} fillOpacity="0.22" />
      <path d="M10 10 V-30 H46 V10" fill={dark} fillOpacity="0.26" />
      <path d="M10 -30 L28 -46 L46 -30" fill={dark} fillOpacity="0.18" />
      <path d="M-38 -6 C-38 -18 -28 -28 -14 -28 C0 -28 10 -18 10 -6 Z" fill={paper} fillOpacity="0.28" />
      <path d="M-32 -28 C-28 -38 -20 -42 -14 -40" opacity="0.5" />
      <g fill={paper} fillOpacity="0.6">
        <rect x="-2" y="-74" width="18" height="42" rx="2" transform="rotate(-4 7 -53)" />
        <rect x="22" y="-70" width="16" height="40" rx="2" transform="rotate(3 30 -50)" />
      </g>
      <path d="M-58 -72 L-2 -72 M-58 -62 L-2 -62" opacity="0.35" />
      {lit ? <circle cx="28" cy="-82" r="4" fill={goldLight} stroke="none" /> : null}
    </g>
  );
}

function Road({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-78 8 L-30 -58 M78 8 L30 -58" />
      <path d="M-30 -58 H30" />
      <path d="M0 -50 V-38 M0 -26 V-14 M0 -2 V10" strokeDasharray="4 6" opacity="0.65" />
      <path d="M-58 8 H-38 M38 8 H58" opacity="0.45" />
      <path d="M-24 -66 H-8 M8 -66 H24" opacity="0.4" />
      {lit ? (
        <>
          <path d="M40 -58 V-78 M30 -68 H50" stroke={gold} />
          <circle cx="40" cy="-80" r="3" fill={goldLight} stroke="none" />
        </>
      ) : null}
    </g>
  );
}

function CaravanGate({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-72 10 L72 10" opacity="0.5" />
      <path d="M-66 10 V-48 H-42 V10 M42 10 V-48 H66 V10" fill={dark} fillOpacity="0.36" />
      <path d="M-66 -48 L-54 -62 L-42 -48 M42 -48 L54 -62 L66 -48" fill={dark} fillOpacity="0.24" />
      <path d="M-18 -30 C-18 -44 -8 -52 4 -52 C18 -52 28 -42 28 -28" opacity="0.9" />
      <path d="M-18 -30 L-10 -10 M28 -28 L20 -10" opacity="0.7" />
      <path d="M-12 -14 H26" strokeWidth="3" opacity="0.6" />
      <path d="M-4 -52 C-2 -64 8 -68 14 -62" opacity="0.5" />
      <rect x="-26" y="-8" width="12" height="10" rx="2" fill={gold} fillOpacity={lit ? 0.55 : 0.3} />
      <rect x="18" y="-8" width="12" height="10" rx="2" fill={gold} fillOpacity={lit ? 0.45 : 0.24} />
      <path d="M-54 -44 L-54 -8 M54 -44 L54 -8" strokeWidth="2" opacity="0.4" />
    </g>
  );
}

function Observatory({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-58 10 L58 10" opacity="0.5" />
      <path d="M-44 10 V-24 H44 V10" fill={dark} fillOpacity="0.3" />
      <path d="M-34 10 V-14 H34 V10" fill={dark} fillOpacity="0.18" />
      <path d="M0 -24 V-54" />
      <circle cx="0" cy="-58" r="22" fill={dark} fillOpacity="0.2" />
      <circle cx="0" cy="-58" r="22" />
      <ellipse cx="0" cy="-58" rx="32" ry="9" transform="rotate(-18 0 -58)" opacity="0.55" />
      <path d="M0 -80 V-92" opacity="0.5" />
      {lit ? (
        <>
          <circle cx="-14" cy="-70" r="2.2" fill={goldLight} stroke="none" />
          <circle cx="18" cy="-62" r="1.8" fill={goldLight} stroke="none" />
          <circle cx="6" cy="-86" r="1.4" fill={goldLight} stroke="none" />
        </>
      ) : null}
    </g>
  );
}

function ArchiveHall({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-66 10 L66 10" opacity="0.5" />
      <path d="M-58 10 V-52 H58 V10" fill={dark} fillOpacity="0.32" />
      <path d="M-58 -52 L0 -72 L58 -52" />
      <path d="M-70 -52 H70" opacity="0.6" />
      <g fill={paper} fillOpacity="0.4">
        <rect x="-48" y="-40" width="10" height="34" rx="2" />
        <rect x="-34" y="-40" width="10" height="34" rx="2" />
        <rect x="-20" y="-40" width="10" height="34" rx="2" />
        <rect x="20" y="-40" width="10" height="34" rx="2" />
        <rect x="34" y="-40" width="10" height="34" rx="2" />
      </g>
      <rect x="-10" y="-18" width="20" height="28" rx="2" fill={dark} fillOpacity="0.3" />
      <path d="M-4 -18 V10 M4 -18 V10" opacity="0.4" />
      {lit ? <circle cx="0" cy="-78" r="4" fill={goldLight} stroke="none" /> : null}
    </g>
  );
}

function Palace({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-78 10 L78 10" opacity="0.5" />
      <path d="M-68 10 V-36 H-46 V10 M-38 10 V-36 H-16 V10 M-8 10 V-36 H14 V10 M22 10 V-36 H44 V10 M52 10 V-36 H74 V10" fill={dark} fillOpacity="0.34" />
      <path d="M-80 -36 H80" />
      <path d="M-68 -36 L0 -70 L68 -36 Z" fill={dark} fillOpacity="0.38" />
      <path d="M-80 -36 L-92 -28 M80 -36 L92 -28" opacity="0.5" />
      <path d="M-30 -70 V-82 M0 -70 V-90 M30 -70 V-82" strokeWidth="2" opacity="0.55" />
      <path d="M-16 10 V-16 H16 V10" fill={dark} fillOpacity="0.2" />
      {lit ? (
        <>
          <circle cx="0" cy="-94" r="5" fill={goldLight} stroke="none" />
          <path d="M-44 -44 L-36 -44 M36 -44 L44 -44" stroke={gold} opacity="0.6" />
        </>
      ) : null}
    </g>
  );
}

function Wall({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-90 12 L90 12" opacity="0.45" />
      <path d="M-88 12 V-30 H-70 V-44 H-52 V-30 H-34 V-44 H-16 V-30 H2 V-44 H20 V-30 H38 V-44 H56 V-30 H74 V-44 H90" fill={dark} fillOpacity="0.3" />
      <path d="M-88 -30 H90" opacity="0.5" />
      <path d="M-62 12 V-10 H-46 V12 M-6 12 V-10 H10 V12 M50 12 V-10 H66 V12" fill={dark} fillOpacity="0.22" />
      <path d="M70 -44 V-66" opacity="0.6" />
      <path d="M62 -66 H78 L74 -80 H66 Z" fill={dark} fillOpacity="0.25" />
      {lit ? (
        <>
          <path d="M70 -70 C66 -76 70 -82 70 -86 C74 -80 76 -76 72 -70 Z" fill={gold} fillOpacity="0.7" />
          <circle cx="70" cy="-90" r="2" fill={goldLight} stroke="none" className="spark" />
        </>
      ) : null}
      <path d="M-90 12 C-60 4 -30 16 0 8 C30 0 60 12 90 4" opacity="0.25" />
    </g>
  );
}

function Port({ lit }: SceneArtProps): ReactElement {
  return (
    <g {...base}>
      <path d="M-88 16 C-68 8 -48 20 -28 12 C-8 4 12 16 32 8 C52 0 72 12 92 4" opacity="0.55" />
      <path d="M-10 8 L-6 -58 L-2 8" />
      <path d="M-6 -54 L-38 -18 H-6 Z" fill={dark} fillOpacity="0.28" />
      <path d="M-4 -50 L24 -12 H-4 Z" fill={dark} fillOpacity="0.18" />
      <path d="M-24 -18 H18" strokeWidth="3" opacity="0.65" />
      <path d="M-6 -18 V-4" opacity="0.55" />
      <path d="M36 12 V-6 H78 V12" fill={dark} fillOpacity="0.25" />
      <path d="M44 12 V0 H70 V12" fill={dark} fillOpacity="0.18" />
      <path d="M82 -8 V-40" strokeWidth="2" opacity="0.4" />
      {lit ? <circle cx="-6" cy="-62" r="4" fill={goldLight} stroke="none" /> : null}
      <path d="M-72 4 C-60 -2 -48 4 -36 -2" opacity="0.3" />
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
  furnace: Furnace,
  wheel: Wheel,
  tablet: Tablet,
  gate: Gate,
  calendar: CalendarStone,
  well: Well,
  plow: Plow,
  stele: Stele,
  caravan: Caravan,
  ironForge: IronForge,
  ironPlow: IronPlow,
  chariot: Chariot,
  aqueduct: Aqueduct,
  alphabetStone: AlphabetStone,
  coinMarket: CoinMarket,
  library: Library,
  academy: Academy,
  paperMill: PaperMill,
  road: Road,
  caravanGate: CaravanGate,
  observatory: Observatory,
  archiveHall: ArchiveHall,
  palace: Palace,
  wall: Wall,
  port: Port,
};
