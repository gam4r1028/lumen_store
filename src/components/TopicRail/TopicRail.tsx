import { useMemo, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { AppItem, Category } from '../../types/app';
import { sortByPopularity } from '../../data';
import { pluralize } from '../../lib/format';
import { CategoryGlyph } from '../CategoryGlyph/CategoryGlyph';
import { AppRailCard } from '../AppRailCard/AppRailCard';
import styles from './TopicRail.module.css';

interface TopicRailProps {
  category: Category;
  apps: AppItem[];
}

/** Горизонтальная тематическая лента приложений одной категории. */
export function TopicRail({ category, apps }: TopicRailProps) {
  const sorted = useMemo(() => sortByPopularity(apps), [apps]);
  if (sorted.length === 0) return null;

  const colorVars = {
    '--cat-color': category.color,
    '--cat-soft': `color-mix(in srgb, ${category.color} 16%, transparent)`,
  } as CSSProperties;

  return (
    <section className={styles.section} aria-labelledby={`rail-${category.slug}`} style={colorVars}>
      <div className={styles.head}>
        <div className={styles.headLeft}>
          <span className={styles.glyph} aria-hidden="true">
            <CategoryGlyph name={category.icon} size={17} strokeWidth={2.2} />
          </span>
          <div className={styles.headText}>
            <h2 className={styles.title} id={`rail-${category.slug}`}>
              {category.name}
            </h2>
            <p className={styles.count}>
              {sorted.length} {pluralize(sorted.length, ['приложение', 'приложения', 'приложений'])}
            </p>
          </div>
        </div>
        <Link to={`/category/${category.slug}`} className={styles.more}>
          Все
          <ChevronRight size={16} strokeWidth={2.5} aria-hidden="true" />
        </Link>
      </div>

      <div className={`${styles.rail} no-scrollbar`}>
        {sorted.map((app) => (
          <AppRailCard key={app.id} app={app} />
        ))}
        <Link to={`/category/${category.slug}`} className={styles.railMore}>
          <span className={styles.railMoreCircle} aria-hidden="true">
            <ChevronRight size={20} strokeWidth={2.3} />
          </span>
          <span className={styles.railMoreText}>Вся категория</span>
        </Link>
      </div>
    </section>
  );
}
