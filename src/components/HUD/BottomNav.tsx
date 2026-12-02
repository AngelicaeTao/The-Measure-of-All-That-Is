import { navigate, type Route } from '../../hooks/useHashRoute';

type Item = {
  route: Route;
  label: string;
  icon: 'home' | 'gacha' | 'civilization' | 'tech' | 'chronicle';
};

const ITEMS: Item[] = [
  { route: 'home', label: '首页', icon: 'home' },
  { route: 'gacha', label: '抽卡', icon: 'gacha' },
  { route: 'civilization', label: '文明', icon: 'civilization' },
  { route: 'tech', label: '科技树', icon: 'tech' },
  { route: 'chronicle', label: '纪事', icon: 'chronicle' },
];

function NavIcon({ name }: { name: Item['icon'] }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === 'home' ? (
        <>
          <path d="M3 11 L12 3 L21 11" />
          <path d="M5 10 V21 H19 V10" />
          <path d="M9.5 21 V14 H14.5 V21" />
        </>
      ) : null}
      {name === 'gacha' ? (
        <>
          <rect x="4" y="7" width="16" height="14" rx="1" />
          <path d="M8 7 V4 H16 V7" />
          <path d="M9 13 H15" />
          <circle cx="12" cy="16.5" r="1.2" />
        </>
      ) : null}
      {name === 'civilization' ? (
        <>
          <path d="M4 21 H20" />
          <path d="M6 21 V10 M10 21 V10 M14 21 V10 M18 21 V10" />
          <path d="M4 10 L12 4 L20 10" />
        </>
      ) : null}
      {name === 'tech' ? (
        <>
          <circle cx="6" cy="18" r="2.4" />
          <circle cx="12" cy="6" r="2.4" />
          <circle cx="19" cy="16" r="2.4" />
          <path d="M7.6 16 L10.8 8.2" />
          <path d="M13.8 7.6 L17.6 14.2" />
        </>
      ) : null}
      {name === 'chronicle' ? (
        <>
          <path d="M5 4 H15 A2 2 0 0 1 17 6 V21 H7 A2 2 0 0 1 5 19 Z" />
          <path d="M17 6 A2 2 0 0 1 19 8 V21 H9" />
          <path d="M8 9 H14 M8 13 H14 M8 17 H12" />
        </>
      ) : null}
    </svg>
  );
}

export function BottomNav({ route }: { route: Route }) {
  return (
    <nav className="bottom-nav" aria-label="主导航">
      {ITEMS.map((item) => (
        <button
          key={item.route}
          type="button"
          className={`bottom-nav__item${route === item.route ? ' is-active' : ''}`}
          onClick={() => navigate(item.route)}
          aria-current={route === item.route ? 'page' : undefined}
        >
          <span className="bottom-nav__icon">
            <NavIcon name={item.icon} />
          </span>
          <span className="bottom-nav__label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
