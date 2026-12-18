import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AboutSheet } from '../components/AboutSheet/AboutSheet';

interface AboutContextValue {
  openAbout: () => void;
}

const AboutContext = createContext<AboutContextValue | null>(null);

/** Управляет нижним листом «О каталоге». Должен находиться внутри InstallationManagerProvider. */
export function AboutProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  const openAbout = useCallback(() => setOpen(true), []);
  const closeAbout = useCallback(() => setOpen(false), []);

  const value = useMemo<AboutContextValue>(() => ({ openAbout }), [openAbout]);

  return (
    <AboutContext.Provider value={value}>
      {children}
      <AboutSheet open={open} onClose={closeAbout} />
    </AboutContext.Provider>
  );
}

export function useAbout(): AboutContextValue {
  const context = useContext(AboutContext);
  if (!context) throw new Error('useAbout должен использоваться внутри AboutProvider');
  return context;
}
