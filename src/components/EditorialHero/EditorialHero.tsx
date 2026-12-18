import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { EditorialCollection } from '../../data/editorials';
import { getAppsByIds } from '../../data';
import { AppIcon } from '../AppIcon/AppIcon';
import styles from './EditorialHero.module.css';

interface EditorialHeroProps {
  editorial: EditorialCollection;
}

/** Крупный редакционный баннер дня/недели с собственным артом из иконок приложений. */
export function EditorialHero({ editorial }: EditorialHeroProps) {
  const apps = getAppsByIds(editorial.appIds);
  const vars = {
    '--art-bg': editorial.artwork.background,
    '--art-accent': editorial.artwork.accent,
    '--art-ink': editorial.artwork.ink,
    '--art-glow': editorial.artwork.glow,
  } as CSSProperties;

  return (
    <article className={styles.hero} style={vars}>
      <Link
        to={`/collection/${editorial.id}`}
        className={styles.link}
        aria-label={`${editorial.title} — открыть подборку`}
      >
        <div className={styles.art} aria-hidden="true">
          <span className={styles.orb} />
          <span className={styles.ring} />
          <span className={styles.ringSmall} />
          <div className={styles.iconFan}>
            {apps.map((app, index) => (
              <span key={app.id} className={styles.fanItem} data-index={index}>
                <AppIcon src={app.icon} size={index === 0 ? 76 : 58} priority />
              </span>
            ))}
          </div>
        </div>

        <div className={styles.content}>
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            {editorial.eyebrow}
          </span>
          <p className={styles.kicker}>{editorial.kicker}</p>
          <h2 className={styles.title}>{editorial.title}</h2>
          <p className={styles.subtitle}>{editorial.subtitle}</p>
          <div className={styles.footer}>
            <span className={styles.cta}>
              Смотреть подборку
              <ArrowRight size={17} strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span className={styles.readTime}>{editorial.readTime}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
