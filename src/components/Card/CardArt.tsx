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

function FurnaceArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M18 84 L82 84" />
      <path d="M26 84 C22 56 32 32 50 24 C68 32 78 56 74 84 Z" fill="currentColor" fillOpacity="0.1" />
      <path d="M40 84 C38 66 44 56 50 52 C56 56 62 66 60 84 Z" fill="currentColor" fillOpacity="0.22" />
      <path d="M50 20 L50 10 M38 24 L32 16 M62 24 L68 16" opacity="0.55" />
      <circle cx="40" cy="16" r="2" fill="currentColor" stroke="none" opacity="0.5" />
    </g>
  );
}

function WheelArt(): ReactElement {
  return (
    <g {...line}>
      <circle cx="50" cy="50" r="32" />
      <circle cx="50" cy="50" r="7" fill="currentColor" fillOpacity="0.2" />
      <path d="M50 18 L50 82 M18 50 L82 50 M27 27 L73 73 M73 27 L27 73" strokeWidth="1.8" opacity="0.75" />
      <path d="M12 88 L88 88" opacity="0.4" />
    </g>
  );
}

function TabletArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M26 86 L28 20 C40 14 60 14 72 20 L74 86 Z" fill="currentColor" fillOpacity="0.1" />
      <path d="M38 32 L38 74 M46 30 L46 76 M54 30 L54 76 M62 32 L62 74" strokeWidth="1.8" opacity="0.7" />
      <path d="M36 44 L44 44 M48 40 L60 40 M36 56 L44 56 M48 52 L62 52" strokeWidth="1.6" opacity="0.5" />
      <path d="M20 88 L80 88" opacity="0.4" />
    </g>
  );
}

function GateArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M14 86 L86 86" />
      <path d="M22 86 L22 30 L34 22 L46 30 L46 86" fill="currentColor" fillOpacity="0.08" />
      <path d="M78 86 L78 30 L66 22 L54 30 L54 86" fill="currentColor" fillOpacity="0.08" />
      <path d="M46 38 L54 38 L54 86 L46 86 Z" fill="currentColor" fillOpacity="0.22" />
      <path d="M30 48 L38 48 M62 48 L70 48" opacity="0.6" />
      <path d="M50 22 L50 10" opacity="0.5" />
    </g>
  );
}

function CalendarArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M32 86 L34 18 C42 12 58 12 66 18 L68 86 Z" fill="currentColor" fillOpacity="0.1" />
      <circle cx="50" cy="40" r="12" />
      <path d="M38 58 L62 58 M38 66 L62 66 M38 74 L62 74" strokeWidth="1.8" opacity="0.6" />
      <path d="M24 86 L76 86" opacity="0.45" />
      <path d="M72 26 L80 18 M80 26 L72 18" opacity="0.5" />
    </g>
  );
}

function ScalesArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M50 16 L50 78" />
      <path d="M24 26 L76 26" />
      <path d="M24 26 L14 52 H34 Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M76 26 L66 52 H86 Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M34 78 L66 78" />
      <circle cx="50" cy="16" r="4" fill="currentColor" fillOpacity="0.3" />
    </g>
  );
}

function CaravanArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M12 84 L88 84" opacity="0.45" />
      <path d="M18 80 L22 52 C14 42 26 30 38 34 C46 36 48 48 44 54 L48 80" />
      <path d="M22 52 C18 36 30 24 40 30" />
      <path d="M52 80 L56 56 C50 46 62 36 72 40 C79 43 80 52 76 58 L80 80" />
      <path d="M56 56 C52 42 63 33 72 37" />
      <circle cx="38" cy="46" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="72" cy="50" r="1.6" fill="currentColor" stroke="none" />
    </g>
  );
}

function IronArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M20 82 L80 82" opacity="0.45" />
      <path d="M28 76 L34 58 L66 58 L72 76 Z" fill="currentColor" fillOpacity="0.12" />
      <path d="M34 52 L52 40 L78 46 L72 58 L40 58 Z" fill="currentColor" fillOpacity="0.16" />
      <path d="M52 40 L46 22" />
      <path d="M38 20 L54 16 L58 26 L42 30 Z" fill="currentColor" fillOpacity="0.2" />
      <path d="M18 44 L28 54 M76 34 L84 28" opacity="0.5" />
      <circle cx="66" cy="32" r="2" fill="currentColor" stroke="none" opacity="0.6" />
      <circle cx="78" cy="44" r="1.4" fill="currentColor" stroke="none" opacity="0.4" />
    </g>
  );
}

function GeometryArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M16 80 L50 22 L84 80 Z" fill="currentColor" fillOpacity="0.08" />
      <circle cx="50" cy="22" r="3" fill="currentColor" fillOpacity="0.3" />
      <path d="M50 22 L38 80 M50 22 L66 80" opacity="0.45" strokeDasharray="3 4" />
      <path d="M38 62 A26 26 0 0 1 62 62" />
      <circle cx="50" cy="80" r="4" fill="currentColor" fillOpacity="0.25" />
      <path d="M66 70 L78 58" opacity="0.6" />
    </g>
  );
}

function MedicineArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M24 46 H76" />
      <path d="M30 46 C30 68 40 80 50 80 C60 80 70 68 70 46 Z" fill="currentColor" fillOpacity="0.1" />
      <path d="M50 18 L50 70 M34 42 L66 42" opacity="0.75" />
      <path d="M38 28 C44 20 56 20 62 28" opacity="0.55" />
      <circle cx="50" cy="18" r="3" fill="currentColor" stroke="none" opacity="0.5" />
      <path d="M20 88 L80 88" opacity="0.35" />
    </g>
  );
}

function IronPlowArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M14 84 L86 84" opacity="0.45" />
      <path d="M22 22 L52 66" strokeWidth="5" />
      <path d="M52 66 L76 46" strokeWidth="5" />
      <path d="M70 42 L86 54 L66 62 Z" fill="currentColor" fillOpacity="0.2" />
      <path d="M30 30 L46 50" strokeWidth="2.4" opacity="0.6" />
      <path d="M60 74 C72 70 82 74 88 70" opacity="0.4" strokeDasharray="3 4" />
      <path d="M12 78 C24 74 34 78 44 74" opacity="0.3" strokeDasharray="3 4" />
    </g>
  );
}

function AqueductArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M12 76 H88" />
      <path d="M18 76 V44 H34 V76 M38 76 V44 H54 V76 M58 76 V44 H74 V76 M78 76 V44 H92 V76" fill="currentColor" fillOpacity="0.08" />
      <path d="M12 44 H88" />
      <path d="M12 36 H88" opacity="0.7" />
      <path d="M20 36 C32 30 42 34 52 34 C64 34 74 30 84 36" opacity="0.6" />
      <path d="M28 60 A10 10 0 0 1 48 60" opacity="0.4" />
      <path d="M52 60 A10 10 0 0 1 72 60" opacity="0.4" />
    </g>
  );
}

function ChariotArt(): ReactElement {
  return (
    <g {...line}>
      <circle cx="38" cy="62" r="18" />
      <circle cx="38" cy="62" r="4" fill="currentColor" fillOpacity="0.2" />
      <path d="M38 44 L38 80 M20 62 L56 62 M25 49 L51 75 M51 49 L25 75" strokeWidth="1.4" opacity="0.6" />
      <path d="M56 56 L78 48 L82 34" />
      <path d="M74 48 L86 52" opacity="0.7" />
      <path d="M18 84 H86" opacity="0.35" />
      <circle cx="78" cy="62" r="2" fill="currentColor" stroke="none" opacity="0.4" />
    </g>
  );
}

function AlphabetArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M28 86 L30 18 C40 12 60 12 70 18 L72 86 Z" fill="currentColor" fillOpacity="0.09" />
      <path d="M40 30 L50 58 M60 30 L50 58 M43 48 L57 48" strokeWidth="2.2" opacity="0.85" />
      <path d="M38 68 L44 68 M52 68 L60 68 M38 76 L60 76" strokeWidth="1.8" opacity="0.55" />
      <path d="M22 86 L78 86" opacity="0.4" />
      <path d="M78 24 L86 16 M86 24 L78 16" opacity="0.45" />
    </g>
  );
}

function CoinArt(): ReactElement {
  return (
    <g {...line}>
      <ellipse cx="50" cy="58" rx="24" ry="24" fill="currentColor" fillOpacity="0.1" />
      <circle cx="50" cy="58" r="24" />
      <circle cx="50" cy="58" r="15" opacity="0.5" />
      <path d="M50 46 L50 70 M38 58 L62 58" strokeWidth="2" opacity="0.7" />
      <ellipse cx="76" cy="76" rx="12" ry="5" fill="currentColor" fillOpacity="0.15" />
      <ellipse cx="26" cy="78" rx="10" ry="4" fill="currentColor" fillOpacity="0.12" />
      <path d="M14 86 H86" opacity="0.35" />
    </g>
  );
}

function ScrollArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M28 22 H72 C78 22 82 26 82 32 C82 38 78 42 72 42 H34" fill="currentColor" fillOpacity="0.09" />
      <path d="M28 76 H72 C78 76 82 72 82 66 C82 60 78 56 72 56 H34" fill="currentColor" fillOpacity="0.09" />
      <path d="M28 22 C22 22 18 26 18 32 C18 38 22 42 28 42" />
      <path d="M28 56 C22 56 18 60 18 66 C18 72 22 76 28 76" />
      <path d="M38 32 H66 M38 40 H60 M40 62 H66 M44 70 H62" opacity="0.55" strokeWidth="1.8" />
      <path d="M28 42 V56" opacity="0.5" />
    </g>
  );
}

function AxialArt(): ReactElement {
  return (
    <g {...line}>
      <circle cx="50" cy="50" r="32" opacity="0.5" />
      <path d="M50 18 V82 M18 50 H82" opacity="0.4" />
      <path d="M50 18 L58 34 M50 18 L42 34 M82 50 L66 58 M82 50 L66 42 M50 82 L42 66 M50 82 L58 66 M18 50 L34 42 M18 50 L34 58" opacity="0.6" />
      <circle cx="50" cy="50" r="8" fill="currentColor" fillOpacity="0.15" />
      <circle cx="50" cy="50" r="2" fill="currentColor" stroke="none" />
    </g>
  );
}

function LogicArt(): ReactElement {
  return (
    <g {...line}>
      <circle cx="28" cy="66" r="10" fill="currentColor" fillOpacity="0.12" />
      <circle cx="72" cy="66" r="10" fill="currentColor" fillOpacity="0.12" />
      <circle cx="50" cy="26" r="10" fill="currentColor" fillOpacity="0.18" />
      <path d="M34 58 L44 36 M66 58 L56 36 M38 66 H62" opacity="0.6" />
      <path d="M38 66 L44 74 L52 66" opacity="0.45" />
      <path d="M18 86 H82" opacity="0.3" />
    </g>
  );
}

function CitizenArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M20 88 V44 H36 V88 M64 88 V44 H80 V88 M28 44 L50 26 L72 44" fill="currentColor" fillOpacity="0.09" />
      <circle cx="50" cy="58" r="6" fill="currentColor" fillOpacity="0.15" />
      <path d="M50 64 V82 M50 70 L40 62 M50 70 L60 62 M50 82 L44 88 M50 82 L56 88" />
      <path d="M12 88 H88" opacity="0.4" />
    </g>
  );
}

function PaperArt(): ReactElement {
  return (
    <g {...line}>
      <rect x="22" y="18" width="56" height="68" rx="3" transform="rotate(-4 50 52)" fill="currentColor" fillOpacity="0.1" />
      <path d="M36 34 H64 M34 44 H60 M38 54 H66 M36 64 H58" strokeWidth="1.8" opacity="0.6" />
      <path d="M22 18 L30 12 M78 18 L70 12" opacity="0.5" />
      <path d="M18 78 C30 74 40 80 52 76" opacity="0.35" />
      <path d="M66 12 C74 8 82 12 84 20" opacity="0.4" />
    </g>
  );
}

function AstroArt(): ReactElement {
  return (
    <g {...line}>
      <circle cx="50" cy="52" r="28" />
      <ellipse cx="50" cy="52" rx="40" ry="12" transform="rotate(-20 50 52)" opacity="0.6" />
      <path d="M50 24 V80 M22 52 H78" opacity="0.35" />
      <circle cx="72" cy="34" r="3" fill="currentColor" fillOpacity="0.3" />
      <circle cx="30" cy="66" r="2" fill="currentColor" stroke="none" opacity="0.5" />
      <path d="M50 16 V10 M50 94 V88" opacity="0.4" />
    </g>
  );
}

function MathArt(): ReactElement {
  return (
    <g {...line}>
      <circle cx="50" cy="52" r="30" fill="currentColor" fillOpacity="0.08" />
      <path d="M50 22 L50 52 L72 66" opacity="0.7" />
      <path d="M20 52 H80 M50 22 V82" opacity="0.3" />
      <path d="M22 80 L40 62 L58 80 Z" opacity="0.45" />
      <text x="58" y="34" fontSize="14" fill="currentColor" stroke="none" opacity="0.6">π</text>
    </g>
  );
}

function RoadArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M10 86 L38 22 M90 86 L62 22" />
      <path d="M38 22 H62" />
      <path d="M50 34 V46 M50 58 V70" strokeDasharray="4 5" opacity="0.7" />
      <path d="M18 74 H30 M70 74 H82" opacity="0.4" />
      <path d="M20 18 H36 M64 18 H80" opacity="0.5" />
      <circle cx="50" cy="16" r="3" fill="currentColor" stroke="none" opacity="0.4" />
    </g>
  );
}

function WallArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M12 82 H88" />
      <path d="M18 82 V48 H28 V40 H38 V48 H48 V40 H58 V48 H68 V40 H78 V48 H88" fill="currentColor" fillOpacity="0.08" />
      <path d="M12 48 H88" opacity="0.5" />
      <path d="M34 82 V64 H44 V82 M60 82 V64 H70 V82" fill="currentColor" fillOpacity="0.15" />
      <path d="M84 40 V20" opacity="0.6" />
      <circle cx="84" cy="16" r="3" fill="currentColor" stroke="none" opacity="0.4" />
      <path d="M14 20 C20 14 26 22 32 16" opacity="0.35" />
    </g>
  );
}

function PortArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M10 84 C24 78 36 86 50 80 C64 74 76 82 90 76" opacity="0.5" />
      <path d="M46 78 L50 20 L54 78" />
      <path d="M50 24 L28 58 H50 Z" fill="currentColor" fillOpacity="0.1" />
      <path d="M50 28 L70 56 H50 Z" fill="currentColor" fillOpacity="0.06" />
      <path d="M26 64 H74" opacity="0.5" />
      <path d="M50 64 V72" opacity="0.6" />
      <path d="M16 30 C22 24 28 32 34 26" opacity="0.3" />
    </g>
  );
}

function SilkArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M14 30 C32 22 46 38 66 30 C76 26 82 30 86 34" />
      <path d="M14 46 C32 38 46 54 66 46 C76 42 82 46 86 50" opacity="0.75" />
      <path d="M14 62 C32 54 46 70 66 62 C76 58 82 62 86 66" opacity="0.55" />
      <path d="M14 76 C32 68 46 84 66 76" opacity="0.35" />
      <path d="M70 16 C78 20 82 28 80 38" opacity="0.4" />
    </g>
  );
}

function LotusArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M50 78 C46 64 46 48 50 34 C54 48 54 64 50 78 Z" fill="currentColor" fillOpacity="0.15" />
      <path d="M50 76 C36 70 26 56 24 40 C38 44 48 58 50 76 Z" fill="currentColor" fillOpacity="0.1" />
      <path d="M50 76 C64 70 74 56 76 40 C62 44 52 58 50 76 Z" fill="currentColor" fillOpacity="0.1" />
      <path d="M50 78 C40 78 28 82 18 88 M50 78 C60 78 72 82 82 88" opacity="0.4" />
      <circle cx="50" cy="88" r="2" fill="currentColor" stroke="none" opacity="0.5" />
    </g>
  );
}

function BambooArt(): ReactElement {
  return (
    <g {...line}>
      <path d="M30 14 V86 M44 14 V86 M58 14 V86 M72 14 V86" opacity="0.7" />
      <path d="M30 34 H44 M44 52 H58 M58 70 H72" opacity="0.5" />
      <path d="M30 24 H44 M44 42 H58 M58 60 H72 M30 76 H44" opacity="0.3" />
      <path d="M18 86 H82" opacity="0.4" />
      <path d="M70 18 L80 10" opacity="0.4" />
    </g>
  );
}

function MandateArt(): ReactElement {
  return (
    <g {...line}>
      <rect x="34" y="24" width="32" height="54" rx="3" fill="currentColor" fillOpacity="0.1" />
      <path d="M50 16 V8 M42 20 L36 12 M58 20 L64 12" opacity="0.55" />
      <path d="M42 38 H58 M42 48 H58 M42 58 H52" strokeWidth="1.8" opacity="0.6" />
      <path d="M28 84 H72" opacity="0.45" />
      <path d="M26 34 C18 40 18 52 26 60" opacity="0.4" />
      <path d="M74 34 C82 40 82 52 74 60" opacity="0.4" />
    </g>
  );
}

function BureauArt(): ReactElement {
  return (
    <g {...line}>
      <rect x="22" y="26" width="56" height="48" rx="2" fill="currentColor" fillOpacity="0.08" />
      <path d="M22 40 H78 M38 26 V74 M62 26 V74" opacity="0.6" />
      <path d="M28 48 H34 M28 56 H34 M44 48 H56 M44 56 H52 M66 48 H72 M66 56 H72" strokeWidth="1.6" opacity="0.55" />
      <path d="M36 74 V82 H64 V74" opacity="0.5" />
      <path d="M50 18 V10" opacity="0.4" />
    </g>
  );
}

function GlobeArt(): ReactElement {
  return (
    <g {...line}>
      <circle cx="50" cy="52" r="30" />
      <ellipse cx="50" cy="52" rx="13" ry="30" opacity="0.6" />
      <ellipse cx="50" cy="52" rx="30" ry="11" opacity="0.5" />
      <path d="M20 52 H80" opacity="0.4" />
      <path d="M50 22 V82" opacity="0.3" />
      <path d="M42 84 L50 94 L58 84" opacity="0.45" />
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
  furnace: FurnaceArt,
  wheel: WheelArt,
  tablet: TabletArt,
  gate: GateArt,
  calendar: CalendarArt,
  scales: ScalesArt,
  caravan: CaravanArt,
  iron: IronArt,
  geometry: GeometryArt,
  medicine: MedicineArt,
  ironPlow: IronPlowArt,
  aqueduct: AqueductArt,
  chariot: ChariotArt,
  alphabet: AlphabetArt,
  coin: CoinArt,
  scroll: ScrollArt,
  axial: AxialArt,
  logic: LogicArt,
  citizen: CitizenArt,
  paper: PaperArt,
  astro: AstroArt,
  math: MathArt,
  road: RoadArt,
  wall: WallArt,
  port: PortArt,
  silk: SilkArt,
  lotus: LotusArt,
  bamboo: BambooArt,
  mandate: MandateArt,
  bureau: BureauArt,
  globe: GlobeArt,
};

export function CardArt({ art }: Props) {
  const Glyph = ART[art] ?? FlameArt;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {Glyph()}
    </svg>
  );
}
