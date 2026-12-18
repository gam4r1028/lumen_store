import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import type { AppItem } from '../../types/app';
import { apps, getAppsByCategory } from '../../data';
import { categories, categoriesBySlug } from '../../data/categories';
import { cx, pluralize } from '../../lib/format';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { AboutButton } from '../../components/AboutSheet/AboutButton';
import { SectionHeader } from '../../components/SectionHeader/SectionHeader';
import { CategoryGlyph } from '../../components/CategoryGlyph/CategoryGlyph';
import { CatalogList } from '../../components/CatalogList/CatalogList';
import styles from './AppsPage.module.css';

const ALL = 'all';

function appsWord(count: number): string {
  return pluralize(count, ['приложение', 'приложения', 'приложений']);
}

/** Полный каталог: карточки категорий, фильтр по категориям, сортировка и фильтр по способу установки. */
export function AppsPage() {
  const [category, setCategory] = useState<string>(ALL);

  const countsByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const app of apps) {
      counts.set(app.category, (counts.get(app.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filtered = useMemo<AppItem[]>(() => {
    if (category === ALL) return apps;
    return getAppsByCategory(category);
  }, [category]);

  const activeCategory = category === ALL ? undefined : categoriesBySlug[category];

  return (
    <main className="page">
      <PageHeader
        eyebrow="Каталог"
        title="Приложения"
        subtitle={`${apps.length} ${appsWord(apps.length)} в ${categories.length} категориях. Сортировка, фильтры и честные способы установки — на одной странице.`}
        trailing={<AboutButton />}
      />

      <section className={styles.categories} aria-labelledby="categories-heading">
        <SectionHeader
          id="categories-heading"
          title="Категории"
          subtitle="Откройте направление, чтобы увидеть описание и популярное"
        />
        <div className={`${styles.categoryRail} no-scrollbar`}>
          {categories.map((item) => {
            const count = countsByCategory.get(item.slug) ?? 0;
            const vars = {
              '--cat-color': item.color,
              '--cat-soft': `color-mix(in srgb, ${item.color} 16%, transparent)`,
            } as CSSProperties;
            return (
              <Link
                key={item.slug}
                to={`/category/${item.slug}`}
                className={styles.categoryCard}
                style={vars}
                aria-label={`${item.name}: ${count} ${appsWord(count)}`}
              >
                <span className={styles.categoryGlyph} aria-hidden="true">
                  <CategoryGlyph name={item.icon} size={22} strokeWidth={2.1} />
                </span>
                <span className={styles.categoryName}>{item.name}</span>
                <span className={styles.categoryCount}>
                  {count} {appsWord(count)}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className={styles.catalog} aria-labelledby="all-apps-heading">
        <SectionHeader
          id="all-apps-heading"
          title={activeCategory ? activeCategory.name : 'Весь каталог'}
          subtitle={
            activeCategory
              ? `${activeCategory.description}`
              : 'Выберите категорию, отсортируйте список и отфильтруйте по способу установки'
          }
        />

        <div className={`${styles.chips} no-scrollbar`} role="group" aria-label="Фильтр по категориям">
          <button
            type="button"
            className={cx(styles.chip, category === ALL && styles.chipActive)}
            aria-pressed={category === ALL}
            onClick={() => setCategory(ALL)}
          >
            Все
            <span className={styles.chipCount}>{apps.length}</span>
          </button>
          {categories.map((item) => {
            const active = category === item.slug;
            const count = countsByCategory.get(item.slug) ?? 0;
            return (
              <button
                key={item.slug}
                type="button"
                className={cx(styles.chip, active && styles.chipActive)}
                aria-pressed={active}
                onClick={() => setCategory(item.slug)}
              >
                {active ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : null}
                {item.name}
                <span className={styles.chipCount}>{count}</span>
              </button>
            );
          })}
        </div>

        <CatalogList apps={filtered} defaultSort="popular" />
      </section>
    </main>
  );
}
