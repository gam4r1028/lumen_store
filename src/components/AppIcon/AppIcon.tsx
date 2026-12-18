import type { CSSProperties } from 'react';
import { assetUrl } from '../../lib/assets';
import { cx } from '../../lib/format';
import styles from './AppIcon.module.css';

interface AppIconProps {
  src: string;
  /** Размер в px; от него вычисляется радиус скругления (22,5%). */
  size?: number;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Иконка приложения. Всегда lazy по умолчанию, декодируется асинхронно
 * и не блокирует основной поток при длинных списках.
 */
export function AppIcon({ src, size = 60, priority = false, className, style }: AppIconProps) {
  return (
    <span
      className={cx(styles.wrap, className)}
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.225), ...style }}
      aria-hidden="true"
    >
      <img
        className={styles.image}
        src={assetUrl(src)}
        alt=""
        width={size}
        height={size}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
      />
    </span>
  );
}
