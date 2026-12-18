import { useMemo, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Layers } from 'lucide-react';
import type { Category } from '../../types/app';
import { getAppsByCategory, sortByPopularity } from '../../data';
import { getCategory } from '../../data/categories';
import { pluralize } from '../../lib/format';
import { SubPageHeader } from '../../components/SubPageHeader/SubPageHeader';
import { SectionHeader } from '../../components/SectionHeader/SectionHeader';
import { CategoryGlyph } from '../../components/CategoryGlyph/CategoryGlyph';
import { AppListRow } from '../../components/AppListRow/AppListRow';
import { CatalogList } from '../../components/CatalogList/CatalogList';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import styles from './CategoryPage.module.css';

function appsWord(count: number): string {
  return pluralize(count, ['приложение', 'приложения', 'приложений']);
}

function CategoryContent({ category }: { category: Category }) {
  const apps = useMemo(() => sortByPopularity(getAppsByCategory(category.slug)), [category.slug]);
  const top = apps.slice(0, 3);

  const methodCount = useMemo(() => {
    const set = new Set<string>();
    for (const app of apps) for (const method of app.installationMethods) set.add(method.type);
    return set.size;
  }, [apps]);

  const vars = {
    '--cat-color': category.color,
    '--cat-soft': `color-mix(in srgb, ${category.color} 16%, transparent)`,
  } as CSSProperties;

  return (
    <div className="subpage">
      <SubPageHeader title={category.name} fallbackTo="/apps" backLabel="Назад к приложениям" />

      <main className={styles.main}>
        <header className={styles.hero} style={vars}>
          <span className={styles.heroGlyph} aria-hidden="true">
            <CategoryGlyph name={category.icon} size={30} strokeWidth={2} />
          </span>
          <p className={styles.eyebrow}>Категория</p>
          <h1 className={styles.title}>{category.name}</h1>
          <p className={styles.description}>{category.description}</p>
          <div className={styles.stats}>
            <span className={styles.stat}>
              <Layers size={14} strokeWidth={2.2} aria-hidden="true" />
              {apps.length} {appsWord(apps.length)}
            </span>
            <span className={styles.stat}>
              <span className={styles.statDot} aria-hidden="true" />
              {methodCount} {pluralize(methodCount, ['способ установки', 'способа установки', 'способов установки'])}
            </span>
          </div>
        </header>

        {apps.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="В категории пока пусто"
            text="Мы добавляем приложения постепенно. Загляните в полный каталог — там уже есть что установить."
          >
            <Link to="/apps" className={styles.emptyLink}>
              Открыть весь каталог
            </Link>
          </EmptyState>
        ) : (
          <>
            <section className={styles.popular} aria-labelledby="category-popular">
              <SectionHeader
                id="category-popular"
                title="Популярное"
                subtitle="Три приложения, которые устанавливают чаще всего"
              />
              <ul className={styles.popularList}>
                {top.map((app, index) => (
                  <AppListRow key={app.id} app={app} index={index} rank={index + 1} trailing="chevron" />
                ))}
              </ul>
            </section>

            <section className={styles.all} aria-labelledby="category-all">
              <SectionHeader
                id="category-all"
                title="Все приложения"
                subtitle={`${apps.length} ${appsWord(apps.length)} в категории «${category.name}» — сортируйте и фильтруйте по способу установки`}
              />
              <CatalogList apps={apps} defaultSort="popular" />
            </section>
          </>
        )}
      </main>
    </div>
  );
}

/** Страница категории: описание, популярное и полный список с фильтрами. */
export function CategoryPage() {
  const { slug } = useParams();
  const category = getCategory(slug);

  if (!category) {
    return (
      <div className="subpage">
        <SubPageHeader title="Категория не найдена" fallbackTo="/apps" backLabel="Назад к каталогу" />
        <main className={styles.main}>
          <EmptyState
            icon={Layers}
            title="Категория не найдена"
            text="Возможно, ссылка устарела. Откройте каталог и выберите направление из списка."
          >
            <Link to="/apps" className={styles.emptyLink}>
              Перейти в каталог
            </Link>
          </EmptyState>
        </main>
      </div>
    );
  }

  return <CategoryContent key={category.slug} category={category} />;
}
