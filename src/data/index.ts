import type { AppItem, Category } from '../types/app';
import rawApps from './apps.json';
import { categoriesBySlug } from './categories';

export const apps = rawApps as AppItem[];

export const appsById: Record<string, AppItem> = Object.fromEntries(
  apps.map((app) => [app.id, app]),
);

export const totalCatalogSize = apps.length;

export function getApp(id: string | undefined): AppItem | undefined {
  return id ? appsById[id] : undefined;
}

export function getAppsByCategory(categorySlug: string): AppItem[] {
  return apps.filter((app) => app.category === categorySlug);
}

export function getCategoryOfApp(app: AppItem): Category | undefined {
  return categoriesBySlug[app.category];
}

export function sortByPopularity(list: AppItem[]): AppItem[] {
  return [...list].sort((a, b) => b.popularity - a.popularity);
}

export function getPopularApps(limit = 5): AppItem[] {
  return sortByPopularity(apps).slice(0, limit);
}

export function getSimilarApps(app: AppItem, limit = 6): AppItem[] {
  const sameCategory = sortByPopularity(
    apps.filter((item) => item.id !== app.id && item.category === app.category),
  );

  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);

  const fallback = sortByPopularity(
    apps.filter((item) => item.id !== app.id && item.category !== app.category),
  );

  return [...sameCategory, ...fallback].slice(0, limit);
}

export function getAppsByIds(ids: string[]): AppItem[] {
  return ids.map((id) => appsById[id]).filter((app): app is AppItem => Boolean(app));
}
