import { useEffect, useState } from 'react';

export type Route = 'home' | 'gacha' | 'civilization' | 'tech' | 'chronicle';

const ROUTES: Route[] = ['home', 'gacha', 'civilization', 'tech', 'chronicle'];

function readRoute(): Route {
  if (typeof window === 'undefined') return 'home';
  const value = window.location.hash.replace(/^#\/?/, '');
  return (ROUTES as string[]).includes(value) ? (value as Route) : 'home';
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHashChange);
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/home');
    }
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}

export function navigate(route: Route): void {
  if (typeof window === 'undefined') return;
  if (window.location.hash !== `#/${route}`) {
    window.location.hash = `#/${route}`;
  }
}
