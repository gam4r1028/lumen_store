import { useMemo } from 'react';
import {
  ArrowUpRight,
  ChevronRight,
  Download,
  FileDown,
  Globe,
  Info,
  ListChecks,
  Smartphone,
  type LucideIcon,
} from 'lucide-react';
import type { AppItem, InstallMethodType } from '../../types/app';
import { getSuitableMethods } from '../../lib/install';
import { useInstallation } from './InstallationContext';
import { cx } from '../../lib/format';
import styles from './InstallMethodsPreview.module.css';

const METHOD_ICONS: Record<InstallMethodType, LucideIcon> = {
  'original-pwa': Globe,
  'ios-profile': FileDown,
  guide: ListChecks,
  'standard-pwa': Download,
};

interface InstallMethodsPreviewProps {
  app: AppItem;
}

/**
 * Блок способов установки на странице приложения: показывает только методы,
 * подходящие текущему устройству и браузеру, и открывает нужный сценарий.
 */
export function InstallMethodsPreview({ app }: InstallMethodsPreviewProps) {
  const { device, openInstall } = useInstallation();
  const suitable = useMemo(() => getSuitableMethods(app, device), [app, device]);
  const isIos = device.platform === 'ios';

  return (
    <section className={styles.section} aria-labelledby="install-heading">
      <div className={styles.head}>
        <h2 className={styles.heading} id="install-heading">
          Способы установки
        </h2>
        <span className={styles.devicePill}>
          <Smartphone size={13} strokeWidth={2.2} aria-hidden="true" />
          {device.summary}
        </span>
      </div>

      <ul className={styles.list}>
        {suitable.map(({ method, recommended, hint }) => {
          const Icon = METHOD_ICONS[method.type];
          const className = cx(styles.card, recommended && styles.cardRecommended);

          const inner = (
            <>
              <span className={styles.icon} aria-hidden="true">
                <Icon size={21} strokeWidth={2.1} />
              </span>
              <span className={styles.body}>
                <span className={styles.titleRow}>
                  <strong className={styles.title}>{method.label}</strong>
                  {recommended ? <span className={styles.badge}>Рекомендуем</span> : null}
                </span>
                <span className={styles.hint}>{hint}</span>
                <span className={styles.text}>{method.description}</span>
              </span>
              <span className={styles.trailing} aria-hidden="true">
                {method.type === 'original-pwa' ? (
                  <ArrowUpRight size={19} strokeWidth={2.2} />
                ) : (
                  <ChevronRight size={19} strokeWidth={2.2} />
                )}
              </span>
            </>
          );

          if (method.type === 'original-pwa') {
            return (
              <li key={method.type}>
                <a
                  className={className}
                  href={app.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {inner}
                </a>
              </li>
            );
          }

          return (
            <li key={method.type}>
              <button
                type="button"
                className={className}
                onClick={() => openInstall(app, { methodType: method.type })}
              >
                {inner}
              </button>
            </li>
          );
        })}
      </ul>

      <div className={styles.note}>
        <Info size={17} strokeWidth={2.1} aria-hidden="true" />
        <p>
          {isIos
            ? 'Safari добавляет сайты на экран «Домой» через «Поделиться» → «На экран „Домой“». Профиль Web Clip создаёт только ярлык и не заменяет полноценную PWA.'
            : 'Системное окно установки браузер показывает только для сайта, открытого в текущей вкладке. Поэтому для сторонних приложений мы ведём на официальный сайт или открываем пошаговую инструкцию — без обёрток и поддельных установщиков.'}
        </p>
      </div>
    </section>
  );
}
