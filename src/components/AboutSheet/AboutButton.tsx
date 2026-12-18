import { useAbout } from '../../contexts/AboutContext';
import { cx } from '../../lib/format';
import styles from './AboutButton.module.css';

interface AboutButtonProps {
  className?: string;
  /** Показывать подпись рядом с иконкой. */
  withLabel?: boolean;
}

/** Кнопка открытия листа «О каталоге» с фирменным знаком. */
export function AboutButton({ className, withLabel = false }: AboutButtonProps) {
  const { openAbout } = useAbout();

  return (
    <button
      type="button"
      className={cx(styles.button, withLabel && styles.wide, className)}
      onClick={openAbout}
      aria-label="О каталоге «Слой»"
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="2" />
        <path d="M12 10.6v6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="12" cy="7.3" r="1.25" fill="currentColor" />
      </svg>
      {withLabel ? <span>О каталоге</span> : null}
    </button>
  );
}
