import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { readStorage, STORAGE_KEYS, writeStorage } from '../lib/storage';

interface FavoritesContextValue {
  favoriteIds: string[];
  favoriteSet: Set<string>;
  count: number;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function readInitialFavorites(): string[] {
  const stored = readStorage<string[]>(STORAGE_KEYS.favorites, [], isStringArray);
  return Array.from(new Set(stored));
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readInitialFavorites);

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds((current) => {
      const exists = current.includes(id);
      const next = exists ? current.filter((item) => item !== id) : [id, ...current];
      writeStorage(STORAGE_KEYS.favorites, next);
      return next;
    });
  }, []);

  // Синхронизация между вкладками.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEYS.favorites) return;
      try {
        const parsed: unknown = event.newValue ? JSON.parse(event.newValue) : [];
        if (isStringArray(parsed)) setFavoriteIds(Array.from(new Set(parsed)));
      } catch {
        // Некорректное значение извне игнорируем.
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favoriteIds,
      favoriteSet,
      count: favoriteIds.length,
      isFavorite: (id: string) => favoriteSet.has(id),
      toggleFavorite,
    }),
    [favoriteIds, favoriteSet, toggleFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites должен использоваться внутри FavoritesProvider');
  return context;
}
