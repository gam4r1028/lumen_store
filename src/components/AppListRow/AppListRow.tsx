import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, HeartOff, Star } from 'lucide-react';
import type { AppItem } from '../../types/app';
import { getCategoryOfApp } from '../../data';
import { useInstallation } from '../InstallationManager/InstallationContext';
import { formatRating } from '../../lib/format';
import { AppIcon } from '../AppIcon/AppIcon';
import styles from './AppListRow.module.css';

interface AppListRowProps {
  app: AppItem;
  /** Позиция в списке: первые строки загружают иконку без lazy. */
  index?: number;
  trailing?: 'install' | 'chevron' | 'remove';
  onRemove?: (app: AppItem) => void;
  /** Показывать порядковый номер (топ категории). */
  rank?: number;
}

function AppListRowComponent({ app, index = 99, trailing = 'install', onRemove, rank }: AppListRowProps) {
  const { openInstall } = useInstallation();
  const category = getCategoryOfApp(app);

  return (
    <li className={styles.item}>
      <Link to={`/app/${app.id}`} className={styles.link} aria-label={`${app.name} — ${app.tagline}`}>
        {typeof rank === 'number' ? (
          <span className={styles.rank} aria-hidden="true">
            {rank}
          </span>
        ) : null}
        <AppIcon src={app.icon} size={60} priority={index < 4} />
        <span className={styles.text}>
          <span className={styles.name}>{app.name}</span>
          <span className={styles.tagline}>{app.tagline}</span>
          <span className={styles.meta}>
            {category ? <span>{category.name}</span> : null}
            {category ? <span className={styles.dot} aria-hidden="true">•</span> : null}
            <span className={styles.rating}>
              <Star size={11} strokeWidth={0} fill="currentColor" aria-hidden="true" />
              {formatRating(app.rating)}
            </span>
          </span>
        </span>
      </Link>

      {trailing === 'install' ? (
        <button
          type="button"
          className={styles.install}
          onClick={() => openInstall(app)}
          aria-label={`Установить ${app.name}`}
        >
          Установить
        </button>
      ) : trailing === 'remove' ? (
        <button
          type="button"
          className={styles.remove}
          onClick={() => onRemove?.(app)}
          aria-label={`Убрать ${app.name} из избранного`}
        >
          <HeartOff size={18} strokeWidth={2.1} aria-hidden="true" />
        </button>
      ) : (
        <span className={styles.chevron} aria-hidden="true">
          <ChevronRight size={19} strokeWidth={2.2} />
        </span>
      )}
    </li>
  );
}

export const AppListRow = memo(AppListRowComponent);
