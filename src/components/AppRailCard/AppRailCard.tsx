import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import type { AppItem } from '../../types/app';
import { formatRating } from '../../lib/format';
import { AppIcon } from '../AppIcon/AppIcon';
import styles from './AppRailCard.module.css';

interface AppRailCardProps {
  app: AppItem;
}

/** Компактная карточка приложения для горизонтальных тематических лент. */
function AppRailCardComponent({ app }: AppRailCardProps) {
  return (
    <Link to={`/app/${app.id}`} className={styles.card} aria-label={`${app.name} — ${app.tagline}`}>
      <AppIcon src={app.icon} size={58} />
      <span className={styles.name}>{app.name}</span>
      <span className={styles.tagline}>{app.tagline}</span>
      <span className={styles.meta}>
        <Star size={11} strokeWidth={0} fill="currentColor" aria-hidden="true" />
        {formatRating(app.rating)}
        <span className={styles.metaDivider} aria-hidden="true">·</span>
        PWA
      </span>
    </Link>
  );
}

export const AppRailCard = memo(AppRailCardComponent);
