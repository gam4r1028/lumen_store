import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cx } from '../../lib/format';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  text: string;
  children?: ReactNode;
  /** Растянуть на высоту экрана для служебных страниц. */
  fullHeight?: boolean;
}

/** Единое пустое состояние: иконка в круге, заголовок, пояснение и действие. */
export function EmptyState({ icon: Icon, title, text, children, fullHeight = false }: EmptyStateProps) {
  return (
    <div className={cx(styles.wrap, fullHeight && styles.full)}>
      <span className={styles.icon} aria-hidden="true">
        <Icon size={28} strokeWidth={1.9} />
      </span>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.text}>{text}</p>
      {children ? <div className={styles.actions}>{children}</div> : null}
    </div>
  );
}
