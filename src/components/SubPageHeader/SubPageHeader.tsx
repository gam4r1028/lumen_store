import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { cx } from '../../lib/format';
import styles from './SubPageHeader.module.css';

interface SubPageHeaderProps {
  title: string;
  fallbackTo: string;
  backLabel?: string;
  trailing?: ReactNode;
}

/**
 * Липкая панель внутренних страниц: кнопка «Назад» с корректным фоллбэком
 * при прямом открытии по ссылке и заголовок, проявляющийся при прокрутке.
 */
export function SubPageHeader({ title, fallbackTo, backLabel = 'Назад', trailing }: SubPageHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleBack = () => {
    // location.key === 'default' означает, что запись открыта напрямую.
    if (location.key === 'default') {
      navigate(fallbackTo, { replace: true });
    } else {
      navigate(-1);
    }
  };

  return (
    <header className={cx(styles.bar, scrolled && styles.scrolled)}>
      <div className={styles.inner}>
        <button type="button" className={styles.back} onClick={handleBack} aria-label={backLabel}>
          <ChevronLeft size={24} strokeWidth={2.4} aria-hidden="true" />
        </button>
        <span className={cx(styles.title, scrolled && styles.titleVisible)} aria-hidden={!scrolled}>
          {title}
        </span>
        <div className={styles.trailing}>{trailing}</div>
      </div>
    </header>
  );
}
