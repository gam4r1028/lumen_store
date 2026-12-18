import type { AppItem, InstallMethodType } from '../types/app';
import { categoriesBySlug } from '../data/categories';

export type SortKey = 'popular' | 'new' | 'alpha' | 'rating';
export type MethodFilter = 'all' | InstallMethodType;

export interface SortOption {
  value: SortKey;
  label: string;
  description: string;
}

export interface MethodFilterOption {
  value: MethodFilter;
  label: string;
  description: string;
}

export const SORT_OPTIONS: SortOption[] = [
  { value: 'popular', label: 'По популярности', description: 'Сначала приложения, которые устанавливают чаще всего' },
  { value: 'new', label: 'По дате добавления', description: 'Сначала недавно появившиеся в каталоге' },
  { value: 'alpha', label: 'По алфавиту', description: 'От А до Я по названию приложения' },
  { value: 'rating', label: 'По рейтингу', description: 'Сначала приложения с самой высокой оценкой' },
];

export const METHOD_FILTER_OPTIONS: MethodFilterOption[] = [
  { value: 'all', label: 'Все способы', description: 'Без ограничений по способу установки' },
  { value: 'original-pwa', label: 'Оригинальная PWA', description: 'Есть переход на официальный сайт разработчика' },
  { value: 'ios-profile', label: 'Профиль iOS (Web Clip)', description: 'Можно скачать .mobileconfig для экрана «Домой»' },
  { value: 'standard-pwa', label: 'Установка из браузера', description: 'Заявлены HTTPS, manifest и service worker' },
  { value: 'guide', label: 'Пошаговая инструкция', description: 'Есть отдельный гайд по установке' },
];

export function sortApps(list: AppItem[], sortKey: SortKey): AppItem[] {
  const sorted = [...list];
  switch (sortKey) {
    case 'new':
      return sorted.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    case 'alpha':
      return sorted.sort((a, b) => a.name.localeCompare(b.name, 'ru', { sensitivity: 'base' }));
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case 'popular':
    default:
      return sorted.sort((a, b) => b.popularity - a.popularity);
  }
}

export function filterAppsByMethod(list: AppItem[], method: MethodFilter): AppItem[] {
  if (method === 'all') return list;
  return list.filter((app) => app.installationMethods.some((item) => item.type === method));
}

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[•·]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeQuery(query: string): string[] {
  return normalizeText(query)
    .split(/[\s,;]+/)
    .map((token) => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((token) => token.length > 0);
}

function fieldMatchScore(field: string, token: string): number {
  const normalized = normalizeText(field);
  if (!normalized) return 0;
  if (normalized === token) return 1.6;

  const words = normalized.split(/[^\p{L}\p{N}]+/u);
  if (words.includes(token)) return 1.35;
  if (words.some((word) => word.startsWith(token))) return 1.15;
  if (normalized.includes(token)) return 0.7;
  return 0;
}

/**
 * Поиск по названию, описанию, категории, разработчику и тегам.
 * Несколько слов объединяются по логике «И»; результаты сортируются по релевантности.
 */
export function searchApps(list: AppItem[], rawQuery: string): AppItem[] {
  const query = normalizeText(rawQuery);
  if (!query) return [];

  const tokens = tokenizeQuery(rawQuery);
  if (tokens.length === 0) return [];

  const scored = list
    .map((app) => {
      const category = categoriesBySlug[app.category];
      const name = normalizeText(app.name);
      let score = 0;

      for (const token of tokens) {
        const fieldScores = [
          fieldMatchScore(app.name, token) * 12,
          fieldMatchScore(app.developer, token) * 6,
          fieldMatchScore(category?.name ?? '', token) * 6,
          ...app.tags.map((tag) => fieldMatchScore(tag, token) * 5),
          fieldMatchScore(app.tagline, token) * 4,
          fieldMatchScore(app.description.join(' '), token) * 1.6,
          fieldMatchScore(
            app.features.map((feature) => `${feature.title} ${feature.text}`).join(' '),
            token,
          ) * 1.4,
          fieldMatchScore(app.badge ?? '', token) * 2,
        ];
        const best = Math.max(...fieldScores);
        if (best <= 0) return { app, score: 0 };
        score += best;
      }

      if (name === query) score += 30;
      else if (name.startsWith(query)) score += 16;
      else if (name.includes(query)) score += 9;
      if (query.length >= 2 && normalizeText(app.tagline).includes(query)) score += 2;

      return { app, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.app.popularity - a.app.popularity);

  return scored.map((entry) => entry.app);
}

export const SEARCH_SUGGESTIONS = [
  'ИИ',
  'заметки',
  'фото',
  'финансы',
  'офлайн',
  'дизайн',
  'почта',
  'задачи',
];
