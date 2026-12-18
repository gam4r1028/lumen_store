import { useMemo, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Layers, Sparkles } from 'lucide-react';
import type { AppItem } from '../../types/app';
import { apps, sortByPopularity } from '../../data';
import { categories } from '../../data/categories';
import { heroEditorial, weeklyCollections } from '../../data/editorials';
import { getGreeting, getTodayLabel } from '../../lib/format';
import { BrandMark } from '../../components/BrandMark/BrandMark';
import { AboutButton } from '../../components/AboutSheet/AboutButton';
import { EditorialHero } from '../../components/EditorialHero/EditorialHero';
import { SectionHeader } from '../../components/SectionHeader/SectionHeader';
import { CollectionCard } from '../../components/CollectionCard/CollectionCard';
import { TopicRail } from '../../components/TopicRail/TopicRail';
import { InstallCatalogBanner } from '../../components/InstallCatalogBanner/InstallCatalogBanner';
import { useAbout } from '../../contexts/AboutContext';
import styles from './TodayPage.module.css';

/** Главная вкладка: приветствие, редакционный баннер, подборки недели и тематические ленты. */
export function TodayPage() {
  const { openAbout } = useAbout();

  const appsByCategory = useMemo(() => {
    const map = new Map<string, AppItem[]>();
    for (const category of categories) {
      const list = apps.filter((app) => app.category === category.slug);
      if (list.length > 0) map.set(category.slug, sortByPopularity(list));
    }
    return map;
  }, []);

  const categoryVars = (color: string) =>
    ({
      '--cat-color': color,
      '--cat-soft': `color-mix(in srgb, ${color} 16%, transparent)`,
    }) as CSSProperties;

  return (
    <main className="page">
      <header className={styles.header}>
        <div className={styles.topRow}>
          <Link to="/" className={styles.brand} aria-label="Слой — на главную">
            <BrandMark size={26} />
            <span className={styles.brandName}>Слой</span>
          </Link>
          <AboutButton />
        </div>
        <p className={styles.date}>{getTodayLabel()}</p>
        <h1 className={styles.greeting}>{getGreeting()}</h1>
        <p className={styles.lead}>
          Лучшие веб-приложения в одном месте. Открываются в браузере, ставятся на экран «Домой» и
          работают без лишних шагов.
        </p>
        <p className={styles.meta}>
          <Sparkles size={14} strokeWidth={2.2} aria-hidden="true" />
          {apps.length} приложений · {categories.length} категорий · обновлено сегодня
        </p>
      </header>

      <section className={styles.heroSection} aria-label="Спецпроект недели">
        <EditorialHero editorial={heroEditorial} />
      </section>

      <section className={styles.section} aria-labelledby="weekly-collections">
        <SectionHeader
          id="weekly-collections"
          title="Подборки недели"
          subtitle="Редакция «Слоя» выбрала главное"
          actionLabel="Спецпроект"
          actionTo={`/collection/${heroEditorial.id}`}
        />
        <div className={`${styles.collectionRail} no-scrollbar`}>
          {weeklyCollections.map((item) => (
            <CollectionCard key={item.id} editorial={item} />
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="topics-heading">
        <SectionHeader
          id="topics-heading"
          title="По интересам"
          subtitle="Горизонтальные ленты по категориям — листайте вбок"
        />
      </section>

      <div className={styles.rails}>
        {categories.map((category) => {
          const list = appsByCategory.get(category.slug);
          if (!list) return null;
          return (
            <div key={category.slug} style={categoryVars(category.color)}>
              <TopicRail category={category} apps={list} />
            </div>
          );
        })}
      </div>

      <section className={styles.catalogBlock} aria-label="Установка каталога">
        <InstallCatalogBanner />
      </section>

      <footer className={styles.footer}>
        <span className={styles.footerIcon} aria-hidden="true">
          <Layers size={18} strokeWidth={2} />
        </span>
        <p>
          «Слой» — независимый каталог. Иконки собраны из глифов Simple Icons (CC0), экраны —
          иллюстративные мокапы.
        </p>
        <button type="button" className={styles.footerLink} onClick={openAbout}>
          Подробнее о каталоге
        </button>
      </footer>
    </main>
  );
}
