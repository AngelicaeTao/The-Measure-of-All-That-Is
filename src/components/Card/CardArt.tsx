import type { ReactElement } from 'react';

type Props = {
  art: string;
};

const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function FlameArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M18 78 L82 78" />
      <path d="M24 82 L76 72" opacity="0.7" />
      <path
        d="M50 16 C64 34 70 44 70 56 C70 69 61 78 50 78 C39 78 30 69 30 56 C30 45 36 36 50 16Z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M50 32 C58 44 61 50 61 58 C61 66 56 71 50 71 C44 71 39 66 39 58 C39 50 43 44 50 32Z" />
      <path d="M50 47 C54 54 55 57 55 61 C55 65 53 67 50 67 C47 67 45 65 45 61 C45 57 47 53 50 47Z" fill="currentColor" fillOpacity="0.3" />
      <circle cx="27" cy="64" r="1.6" fill="currentColor" />
      <circle cx="73" cy="58" r="1.2" fill="currentColor" />
    </g>
  );
}

function TallyArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M24 30 C16 24 24 14 32 22 L74 64 C82 72 74 82 66 74 Z" />
      <path d="M34 34 L40 28" opacity="0.55" />
      <path d="M30 42 L36 48" />
      <path d="M38 50 L44 56" />
      <path d="M46 58 L52 64" />
      <path d="M54 66 L60 72" />
      <path d="M70 80 L74 76" opacity="0.55" />
    </g>
  );
}

function MoonArt(): ReactElement {
  return (
    <g {...line}>
      <path
        d="M64 22 A29 29 0 1 0 64 78 A23 23 0 1 1 64 22Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <circle cx="28" cy="28" r="2" fill="currentColor" stroke="none" />
      <circle cx="76" cy="22" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="82" cy="42" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="24" cy="58" r="1.2" fill="currentColor" stroke="none" />
      <path d="M18 86 L82 86" opacity="0.45" />
    </g>
  );
}

function HerbArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M50 84 C50 66 48 50 52 28" />
      <path d="M51 62 C38 58 30 48 30 36 C42 38 50 46 51 62Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M52 50 C64 46 72 38 72 26 C60 28 52 36 52 50Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M50 74 C42 72 36 66 34 58" />
      <path d="M50 68 C58 66 64 60 66 52" />
      <path d="M24 86 L76 86" opacity="0.45" />
    </g>
  );
}

function AxeArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M40 82 L60 22" />
      <path d="M54 28 C66 22 76 26 80 36 C72 44 62 48 52 46 Z" fill="currentColor" fillOpacity="0.16" />
      <path d="M32 76 C24 82 18 86 14 88" opacity="0.4" />
      <path d="M22 84 L34 88 L30 76 Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M46 86 L58 90 L54 78 Z" fill="currentColor" fillOpacity="0.12" />
    </g>
  );
}

function NeedleArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M22 78 L76 24" />
      <ellipse cx="78" cy="22" rx="4.5" ry="2.5" transform="rotate(-45 78 22)" />
      <path d="M22 78 C16 84 14 88 16 90 C20 90 24 86 26 82" opacity="0.7" />
      <path d="M52 52 C62 62 75 62 82 54" opacity="0.45" strokeDasharray="3 4" />
      <path d="M40 66 C34 58 26 56 20 60" opacity="0.35" strokeDasharray="2 4" />
    </g>
  );
}

function BowArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M30 18 C76 26 82 66 56 84" />
      <path d="M30 18 L56 84" strokeDasharray="2 3" opacity="0.55" />
      <path d="M34 52 L74 52" />
      <path d="M74 52 L64 46 M74 52 L64 58" />
      <path d="M18 88 L46 76" opacity="0.45" />
      <path d="M52 80 L82 80" opacity="0.4" />
    </g>
  );
}

function CanoeArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M14 58 C34 72 66 72 86 58 C72 82 28 82 14 58Z" fill="currentColor" fillOpacity="0.13" />
      <path d="M22 62 C40 70 60 70 78 62" opacity="0.7" />
      <path d="M58 34 L70 66" />
      <path d="M66 30 L62 38 L74 42 Z" fill="currentColor" fillOpacity="0.14" />
      <path d="M8 84 C24 80 36 88 52 84 C68 80 80 88 94 84" opacity="0.35" />
    </g>
  );
}

function SpeechArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M14 22 H56 V48 H34 L24 58 V48 H14 Z" fill="currentColor" fillOpacity="0.1" />
      <path d="M46 46 H86 V70 H70 L62 78 V70 H46 Z" fill="currentColor" fillOpacity="0.06" />
      <path d="M24 32 H46 M24 39 H40" opacity="0.65" />
      <path d="M56 56 H76 M56 63 H70" opacity="0.65" />
      <circle cx="50" cy="86" r="3" fill="currentColor" stroke="none" opacity="0.35" />
    </g>
  );
}

function BisonArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M22 50 C28 34 44 28 58 32 C68 34 76 42 78 52 C80 60 76 66 70 68 L66 84 M42 68 L40 84" />
      <path d="M22 50 C16 44 14 36 18 30 C26 34 30 40 30 48" fill="currentColor" fillOpacity="0.1" />
      <path d="M30 48 C38 44 46 44 54 48" opacity="0.6" />
      <path d="M62 68 L60 84" />
      <path d="M70 68 L74 84" />
      <circle cx="70" cy="48" r="1.6" fill="currentColor" stroke="none" />
      <path d="M14 88 L86 88" opacity="0.35" />
    </g>
  );
}

function MoundArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M12 78 C30 48 70 48 88 78" fill="currentColor" fillOpacity="0.1" />
      <path d="M50 78 L50 40" />
      <path d="M50 46 L66 40" />
      <path d="M50 56 L36 50" opacity="0.6" />
      <path d="M22 86 L78 86" opacity="0.4" />
      <circle cx="32" cy="74" r="3" fill="currentColor" fillOpacity="0.2" />
      <circle cx="68" cy="72" r="2.4" fill="currentColor" fillOpacity="0.2" />
    </g>
  );
}

function FluteArt(): ReactElement {
  return (
    <g {...line}>
      <rect x="16" y="48" width="58" height="10" rx="5" transform="rotate(-12 45 53)" fill="currentColor" fillOpacity="0.08" />
      <circle cx="30" cy="50" r="2" />
      <circle cx="40" cy="48" r="2" />
      <circle cx="50" cy="46" r="2" />
      <circle cx="60" cy="44" r="2" />
      <path d="M72 38 C80 30 82 24 80 18" opacity="0.5" />
      <path d="M82 44 C90 36 92 30 90 24" opacity="0.35" />
      <circle cx="82" cy="56" r="2.5" fill="currentColor" stroke="none" opacity="0.3" />
    </g>
  );
}

function TotemArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M38 88 L42 18 L58 18 L62 88" />
      <path d="M38 32 L26 24 L20 36 L34 44" fill="currentColor" fillOpacity="0.1" />
      <path d="M62 32 L74 24 L80 36 L66 44" fill="currentColor" fillOpacity="0.1" />
      <circle cx="46" cy="34" r="2" fill="currentColor" stroke="none" />
      <circle cx="54" cy="34" r="2" fill="currentColor" stroke="none" />
      <path d="M46 44 L54 44" />
      <path d="M44 58 L56 58 M44 66 L56 66" opacity="0.55" />
      <path d="M30 88 L70 88" opacity="0.45" />
    </g>
  );
}

function MaskArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M50 16 C70 16 78 32 76 52 C74 72 64 84 50 84 C36 84 26 72 24 52 C22 32 30 16 50 16Z" fill="currentColor" fillOpacity="0.1" />
      <path d="M34 42 L44 42 M56 42 L66 42" />
      <circle cx="39" cy="42" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="61" cy="42" r="2.2" fill="currentColor" stroke="none" />
      <path d="M50 48 L46 58 L54 58" />
      <path d="M38 68 C44 74 56 74 62 68" />
      <path d="M24 30 L14 22 M76 30 L86 22" opacity="0.5" />
    </g>
  );
}

function StonesArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M20 84 L26 40 L38 38 L42 84 Z" fill="currentColor" fillOpacity="0.08" />
      <path d="M46 84 L50 28 L62 26 L68 84 Z" fill="currentColor" fillOpacity="0.08" />
      <path d="M70 84 L76 50 L86 48 L88 84 Z" fill="currentColor" fillOpacity="0.08" />
      <circle cx="50" cy="18" r="9" />
      <path d="M50 26 L50 34" opacity="0.5" />
      <path d="M10 88 L90 88" opacity="0.35" />
    </g>
  );
}

function CircleArt(): ReactElement {
  return (
    <g {...line}>
      <circle cx="50" cy="52" r="8" opacity="0.5" />
      <path d="M50 44 L50 28 M50 60 L50 76 M42 50 L26 42 M58 50 L74 42" opacity="0.35" />
      <circle cx="50" cy="24" r="5" fill="currentColor" fillOpacity="0.12" />
      <circle cx="50" cy="80" r="5" fill="currentColor" fillOpacity="0.12" />
      <circle cx="24" cy="40" r="5" fill="currentColor" fillOpacity="0.12" />
      <circle cx="76" cy="40" r="5" fill="currentColor" fillOpacity="0.12" />
      <circle cx="24" cy="70" r="5" fill="currentColor" fillOpacity="0.12" />
      <circle cx="76" cy="70" r="5" fill="currentColor" fillOpacity="0.12" />
    </g>
  );
}

const ART: Record<string, () => ReactElement> = {
  flame: FlameArt,
  tally: TallyArt,
  moon: MoonArt,
  herb: HerbArt,
  axe: AxeArt,
  needle: NeedleArt,
  bow: BowArt,
  canoe: CanoeArt,
  speech: SpeechArt,
  bison: BisonArt,
  mound: MoundArt,
  flute: FluteArt,
  totem: TotemArt,
  mask: MaskArt,
  stones: StonesArt,
  circle: CircleArt,
};

export function CardArt({ art }: Props) {
  const Glyph = ART[art] ?? FlameArt;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {Glyph()}
    </svg>
  );
}
