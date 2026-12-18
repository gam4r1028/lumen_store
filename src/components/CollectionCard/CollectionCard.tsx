import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { EditorialCollection } from '../../data/editorials';
import { getAppsByIds } from '../../data';
import { AppIcon } from '../AppIcon/AppIcon';
import styles from './CollectionCard.module.css';

interface CollectionCardProps {
  editorial: EditorialCollection;
}

/** Карточка редакционной подборки для горизонтальной ленты «Подборки недели». */
export function CollectionCard({ editorial }: CollectionCardProps) {
  const apps = getAppsByIds(editorial.appIds);
  const vars = {
    '--art-bg': editorial.artwork.background,
    '--art-accent': editorial.artwork.accent,
    '--art-ink': editorial.artwork.ink,
    '--art-glow': editorial.artwork.glow,
  } as CSSProperties;

  return (
    <article className={styles.card} style={vars}>
      <Link
        to={`/collection/${editorial.id}`}
        className={styles.link}
        aria-label={`${editorial.title} — подборка из ${apps.length} приложений`}
      >
        <span className={styles.orb} aria-hidden="true" />
        <div className={styles.top}>
          <span className={styles.eyebrow}>{editorial.eyebrow}</span>
          <span className={styles.readTime}>{editorial.readTime}</span>
        </div>
        <p className={styles.kicker}>{editorial.kicker}</p>
        <h3 className={styles.title}>{editorial.title}</h3>
        <p className={styles.subtitle}>{editorial.subtitle}</p>
        <div className={styles.bottom}>
          <div className={styles.icons} aria-hidden="true">
            {apps.slice(0, 4).map((app) => (
              <span key={app.id} className={styles.iconItem}>
                <AppIcon src={app.icon} size={34} />
              </span>
            ))}
          </div>
          <span className={styles.arrow} aria-hidden="true">
            <ArrowUpRight size={18} strokeWidth={2.4} />
          </span>
        </div>
      </Link>
    </article>
  );
}
