import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';

interface RouterState {
  path: string;
  params: Record<string, string>;
  navigate: (to: string) => void;
  back: () => void;
}

const RouterContext = createContext<RouterState | undefined>(undefined);

function parsePath(): { path: string; params: Record<string, string> } {
  const hash = window.location.hash.slice(1) || '/';
  const [path, query] = hash.split('?');
  const params: Record<string, string> = {};
  if (query) {
    new URLSearchParams(query).forEach((v, k) => (params[k] = v));
  }
  return { path: path || '/', params };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [{ path, params }, setState] = useState(parsePath);

  useEffect(() => {
    const onChange = () => setState(parsePath());
    window.addEventListener('hashchange', onChange);
    if (!window.location.hash) window.location.hash = '/';
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((to: string) => {
    if (to.startsWith('#')) to = to.slice(1);
    window.location.hash = to;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const back = useCallback(() => window.history.back(), []);

  return (
    <RouterContext.Provider value={{ path, params, navigate, back }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used within RouterProvider');
  return ctx;
}
