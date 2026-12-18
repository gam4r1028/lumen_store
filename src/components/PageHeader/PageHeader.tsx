import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  trailing?: ReactNode;
  children?: ReactNode;
}

/** Крупный заголовок корневой страницы в духе мобильной ОС. */
export function PageHeader({ title, eyebrow, subtitle, trailing, children }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      {eyebrow || trailing ? (
        <div className={styles.topRow}>
          {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : <span />}
          {trailing ? <div className={styles.trailing}>{trailing}</div> : null}
        </div>
      ) : null}
      <h1 className={styles.title}>{title}</h1>
      {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
      {children}
    </header>
  );
}
