import type { AppScreenshot } from '../../types/app';
import { assetUrl } from '../../lib/assets';
import styles from './ScreenshotGallery.module.css';

interface ScreenshotGalleryProps {
  screenshots: AppScreenshot[];
  appName: string;
}

/** Горизонтальная галерея иллюстративных экранов приложения в пропорциях телефона. */
export function ScreenshotGallery({ screenshots, appName }: ScreenshotGalleryProps) {
  if (screenshots.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="screens-heading">
      <div className={styles.head}>
        <h2 className={styles.heading} id="screens-heading">
          Экраны
        </h2>
        <span className={styles.caption}>Иллюстративные мокапы</span>
      </div>

      <div className={`${styles.rail} no-scrollbar`}>
        {screenshots.map((shot, index) => (
          <figure key={shot.src} className={styles.item}>
            <div className={styles.frame}>
              <img
                className={styles.image}
                src={assetUrl(shot.src)}
                alt={`${appName}: ${shot.alt}`}
                width={390}
                height={844}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </div>
            <figcaption className={styles.number} aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </figcaption>
          </figure>
        ))}
      </div>

      <p className={styles.note}>
        Экраны — стилизованные иллюстрации возможностей, а не снимки реального интерфейса сервиса.
      </p>
    </section>
  );
}
