import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import styles from './SectionHeader.module.css';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  /** Ссылка «Все» на отдельную страницу (категория, коллекция). */
  actionTo?: string;
  actionLabel?: string;
  /** Кнопка-действие вместо ссылки. */
  onAction?: () => void;
  id?: string;
  children?: ReactNode;
}

export function SectionHeader({
  title,
  subtitle,
  actionTo,
  actionLabel = 'Все',
  onAction,
  id,
  children,
}: SectionHeaderProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.row}>
        <div className={styles.text}>
          <h2 className={styles.title} id={id}>
            {title}
          </h2>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
        </div>
        {actionTo ? (
          <Link to={actionTo} className={styles.action}>
            {actionLabel}
            <ChevronRight size={16} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        ) : onAction ? (
          <button type="button" className={styles.action} onClick={onAction}>
            {actionLabel}
            <ChevronRight size={16} strokeWidth={2.5} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {children}
    </div>
  );
}
