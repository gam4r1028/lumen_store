/**
 * Возвращает корректный URL для файла из public/ с учётом base ('./').
 * Hash-часть адреса не влияет на разрешение относительных путей.
 */
export function assetUrl(path: string): string {
  const clean = path.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  return `${base}${clean}`;
}
