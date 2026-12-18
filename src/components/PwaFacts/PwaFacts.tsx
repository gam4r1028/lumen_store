import type { CSSProperties } from 'react';
import { Check, FileText, Palette, RefreshCw, ShieldCheck, X, type LucideIcon } from 'lucide-react';
import type { AppItem, DisplayMode } from '../../types/app';
import { cx } from '../../lib/format';
import styles from './PwaFacts.module.css';

const DISPLAY_LABELS: Record<DisplayMode, string> = {
  standalone: 'standalone — отдельное окно',
  fullscreen: 'fullscreen — полный экран',
  'minimal-ui': 'minimal-ui — минимум элементов',
  browser: 'browser — обычная вкладка',
};

interface FactCheck {
  key: string;
  label: string;
  ok: boolean;
  icon: LucideIcon;
}

/** Технические факты о PWA: HTTPS, манифест, service worker, start_url, scope, display. */
export function PwaFacts({ app }: { app: AppItem }) {
  const { pwa } = app;
  const checks: FactCheck[] = [
    { key: 'https', label: 'HTTPS', ok: pwa.https, icon: ShieldCheck },
    { key: 'manifest', label: 'Манифест', ok: pwa.manifest, icon: FileText },
    { key: 'sw', label: 'Service Worker', ok: pwa.serviceWorker, icon: RefreshCw },
  ];
  const themeVars = { '--fact-color': pwa.themeColor || app.accent } as CSSProperties;

  return (
    <section className={styles.section} aria-labelledby="pwa-facts-heading">
      <div className={styles.head}>
        <h2 className={styles.heading} id="pwa-facts-heading">
          PWA-факты
        </h2>
        <span className={styles.caption}>Из манифеста и документации сервиса</span>
      </div>

      <div className={styles.checks}>
        {checks.map(({ key, label, ok, icon: Icon }) => (
          <div key={key} className={cx(styles.check, ok ? styles.checkOk : styles.checkNo)}>
            <span className={styles.checkIcon} aria-hidden="true">
              <Icon size={17} strokeWidth={2.2} />
            </span>
            <span className={styles.checkText}>
              <span className={styles.checkLabel}>{label}</span>
              <span className={styles.checkValue}>
                {ok ? 'Есть' : 'Нет'}
                <span className={styles.checkMark} aria-hidden="true">
                  {ok ? <Check size={12} strokeWidth={3.2} /> : <X size={12} strokeWidth={3.2} />}
                </span>
              </span>
            </span>
          </div>
        ))}
      </div>

      <dl className={styles.table}>
        <div className={styles.row}>
          <dt>start_url</dt>
          <dd>
            <code>{pwa.startUrl}</code>
          </dd>
        </div>
        <div className={styles.row}>
          <dt>scope</dt>
          <dd>
            <code>{pwa.scope}</code>
          </dd>
        </div>
        <div className={styles.row}>
          <dt>display</dt>
          <dd>{DISPLAY_LABELS[pwa.display]}</dd>
        </div>
        <div className={styles.row}>
          <dt>theme_color</dt>
          <dd className={styles.themeValue}>
            <span className={styles.swatch} style={themeVars} aria-hidden="true" />
            <code>{pwa.themeColor}</code>
          </dd>
        </div>
        <div className={styles.row}>
          <dt>Официальный адрес</dt>
          <dd>
            <a
              className={styles.link}
              href={app.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {app.originalUrl}
            </a>
          </dd>
        </div>
      </dl>

      <p className={styles.footnote}>
        <Palette size={15} strokeWidth={2.1} aria-hidden="true" />
        Данные носят справочный характер: разработчик может изменить манифест или временно отключить
        service worker. Актуальное состояние всегда видно в самом приложении.
      </p>
    </section>
  );
}
