import { useMemo, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, ChevronRight, Clock } from 'lucide-react';
import type { EditorialCollection } from '../../data/editorials';
import { getEditorial } from '../../data/editorials';
import { getAppsByIds } from '../../data';
import { categoriesBySlug } from '../../data/categories';
import { pluralize } from '../../lib/format';
import { SubPageHeader } from '../../components/SubPageHeader/SubPageHeader';
import { AppIcon } from '../../components/AppIcon/AppIcon';
import { AppListRow } from '../../components/AppListRow/AppListRow';
import { CategoryGlyph } from '../../components/CategoryGlyph/CategoryGlyph';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import styles from './CollectionPage.module.css';

function CollectionContent({ editorial }: { editorial: EditorialCollection }) {
  const apps = useMemo(() => getAppsByIds(editorial.appIds), [editorial.appIds]);
  const category = categoriesBySlug[editorial.categorySlug];
  const vars = {
    '--art-bg': editorial.artwork.background,
    '--art-accent': editorial.artwork.accent,
    '--art-ink': editorial.artwork.ink,
    '--art-glow': editorial.artwork.glow,
  } as CSSProperties;

  return (
    <div className="subpage">
      <SubPageHeader title={editorial.title} fallbackTo="/" backLabel="Назад на главную" />

      <main className={styles.main}>
        <header className={styles.hero} style={vars}>
          <span className={styles.orb} aria-hidden="true" />
          <span className={styles.ring} aria-hidden="true" />
          <div className={styles.heroTop}>
            <span className={styles.eyebrow}>{editorial.eyebrow}</span>
            <span className={styles.readTime}>
              <Clock size={13} strokeWidth={2.2} aria-hidden="true" />
              {editorial.readTime}
            </span>
          </div>
          <p className={styles.kicker}>{editorial.kicker}</p>
          <h1 className={styles.title}>{editorial.title}</h1>
          <p className={styles.subtitle}>{editorial.subtitle}</p>
          <div className={styles.artRow}>
            <div className={styles.icons} aria-hidden="true">
              {apps.map((app) => (
                <span key={app.id} className={styles.iconItem}>
                  <AppIcon src={app.icon} size={44} priority />
                </span>
              ))}
            </div>
            <span className={styles.artCount}>
              {apps.length} {pluralize(apps.length, ['приложение', 'приложения', 'приложений'])}
            </span>
          </div>
        </header>

        <section className={styles.listSection} aria-labelledby="collection-apps">
          <div className={styles.listHead}>
            <h2 className={styles.listTitle} id="collection-apps">
              В подборке
            </h2>
            <span className={styles.listCaption}>Порядок — от редакции</span>
          </div>
          <ul className={styles.list}>
            {apps.map((app, index) => (
              <AppListRow key={app.id} app={app} index={index} trailing="install" />
            ))}
          </ul>
        </section>

        {category ? (
          <Link to={`/category/${category.slug}`} className={styles.categoryLink}>
            <span
              className={styles.categoryGlyph}
              style={{ background: `color-mix(in srgb, ${category.color} 16%, transparent)`, color: category.color }}
              aria-hidden="true"
            >
              <CategoryGlyph name={category.icon} size={20} strokeWidth={2.1} />
            </span>
            <span className={styles.categoryText}>
              <span className={styles.categoryLabel}>Вся категория</span>
              <span className={styles.categoryName}>{category.name}</span>
            </span>
            <ChevronRight size={19} strokeWidth={2.2} className={styles.categoryChevron} aria-hidden="true" />
          </Link>
        ) : null}

        <div className={styles.editorialNote}>
          <BookOpen size={18} strokeWidth={2.1} aria-hidden="true" />
          <p>
            Подборка редакции «Слоя». Мы не сотрудничаем с сервисами и не получаем вознаграждение за
            упоминания — выбираем приложения, которыми пользуемся сами. Способы установки подобраны
            под ваше устройство на странице каждого приложения.
          </p>
        </div>

        <Link to="/apps" className={styles.backAction}>
          Смотреть весь каталог
          <ArrowRight size={17} strokeWidth={2.4} aria-hidden="true" />
        </Link>
      </main>
    </div>
  );
}

/** Страница редакционной подборки. */
export function CollectionPage() {
  const { id } = useParams();
  const editorial = getEditorial(id);

  if (!editorial) {
    return (
      <div className="subpage">
        <SubPageHeader title="Подборка не найдена" fallbackTo="/" backLabel="Назад на главную" />
        <main className={styles.main}>
          <EmptyState
            icon={BookOpen}
            title="Подборка не найдена"
            text="Возможно, ссылка устарела. На главной всегда есть свежие редакционные подборки."
          >
            <Link to="/" className={styles.primaryLink}>
              На главную
            </Link>
          </EmptyState>
        </main>
      </div>
    );
  }

  return <CollectionContent key={editorial.id} editorial={editorial} />;
}
