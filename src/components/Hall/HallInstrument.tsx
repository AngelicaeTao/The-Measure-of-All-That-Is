import type { Category } from '../../game/types';

type Props = {
  category: Category;
  color: string;
};

export function HallInstrument({ category, color }: Props) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {category === 'science' ? (
        <>
          <circle cx="60" cy="54" r="28" />
          <ellipse cx="60" cy="54" rx="43" ry="15" />
          <ellipse
            cx="60"
            cy="54"
            rx="15"
            ry="43"
            transform="rotate(24 60 54)"
          />
          <line x1="60" y1="12" x2="60" y2="96" />
          <path d="M38 94 L60 106 L82 94" />
          <circle cx="60" cy="54" r="3.6" fill={color} stroke="none" />
          <circle cx="24" cy="34" r="2" fill={color} stroke="none" />
          <circle cx="94" cy="42" r="1.6" fill={color} stroke="none" />
          <circle cx="88" cy="20" r="1.2" fill={color} stroke="none" />
          <circle cx="30" cy="72" r="1.2" fill={color} stroke="none" />
        </>
      ) : null}

      {category === 'engineering' ? (
        <>
          <circle cx="58" cy="48" r="20" />
          <circle cx="58" cy="48" r="7" fill={color} fillOpacity="0.22" />
          {Array.from({ length: 8 }).map((_, index) => {
            const angle = (index * Math.PI) / 4;
            const x1 = 58 + Math.cos(angle) * 24;
            const y1 = 48 + Math.sin(angle) * 24;
            const x2 = 58 + Math.cos(angle) * 31;
            const y2 = 48 + Math.sin(angle) * 31;
            return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
          <path d="M24 96 H92 L82 78 H34 Z" />
          <path d="M46 78 C46 68 52 64 58 54 C64 64 70 68 70 78" />
          <path d="M52 72 C53 66 56 63 58 59" opacity="0.6" />
          <circle cx="94" cy="34" r="1.6" fill={color} stroke="none" />
          <circle cx="26" cy="46" r="1.4" fill={color} stroke="none" />
        </>
      ) : null}

      {category === 'humanities' ? (
        <>
          <path d="M28 32 H58 C66 32 72 38 72 46 V84 H42 C34 84 28 78 28 70 Z" />
          <path d="M36 44 H62" opacity="0.7" />
          <path d="M36 54 H58" opacity="0.7" />
          <path d="M36 64 H62" opacity="0.55" />
          <path d="M78 30 C72 42 72 74 78 86" />
          <path d="M102 30 C108 42 108 74 102 86" />
          <path d="M78 42 H102" />
          <path d="M78 58 H102" opacity="0.6" />
          <line x1="84" y1="42" x2="84" y2="86" opacity="0.6" />
          <line x1="90" y1="42" x2="90" y2="86" opacity="0.6" />
          <line x1="96" y1="42" x2="96" y2="86" opacity="0.6" />
          <circle cx="90" cy="96" r="2" fill={color} stroke="none" />
        </>
      ) : null}

      {category === 'philosophy' ? (
        <>
          <path d="M38 72 C32 60 38 42 56 38 C74 42 80 60 74 72 C68 82 44 82 38 72 Z" />
          <path d="M42 42 L37 27 L53 37" />
          <path d="M70 42 L75 27 L59 37" />
          <circle cx="49" cy="55" r="7" />
          <circle cx="65" cy="55" r="7" />
          <circle cx="49" cy="55" r="2.2" fill={color} stroke="none" />
          <circle cx="65" cy="55" r="2.2" fill={color} stroke="none" />
          <path d="M54 64 L57 70 L60 64" />
          <path d="M34 82 H82" />
          <path d="M30 88 H86" opacity="0.5" />
          <path d="M94 42 V86" />
          <path d="M90 86 H98" />
          <path d="M94 42 C90 38 90 32 94 28 C98 32 98 38 94 42 Z" fill={color} fillOpacity="0.35" />
        </>
      ) : null}
    </svg>
  );
}
