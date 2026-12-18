import { useMemo, type MouseEvent } from 'react';
import {
  ArrowUpRight,
  ChevronRight,
  Download,
  FileDown,
  Globe,
  ListChecks,
  ShieldCheck,
  Smartphone,
  type LucideIcon,
} from 'lucide-react';
import type { AppItem, InstallMethodType } from '../../types/app';
import type { DeviceInfo } from '../../lib/platform';
import { getSuitableMethods } from '../../lib/install';
import { AppIcon } from '../AppIcon/AppIcon';
import { cx } from '../../lib/format';
import type { ManagerState } from './InstallationContext';
import styles from './InstallationManager.module.css';

const METHOD_ICONS: Record<InstallMethodType, LucideIcon> = {
  'original-pwa': Globe,
  'ios-profile': FileDown,
  guide: ListChecks,
  'standard-pwa': Download,
};

interface MethodsViewProps {
  app: AppItem;
  device: DeviceInfo;
  onClose: () => void;
  onNavigate: (next: ManagerState) => void;
}

export function MethodsView({ app, device, onClose, onNavigate }: MethodsViewProps) {
  const suitable = useMemo(() => getSuitableMethods(app, device), [app, device]);

  const handleSelect = (methodType: InstallMethodType) => {
    if (methodType === 'ios-profile') {
      onNavigate({ app, view: 'profile', methodType });
      return;
    }
    if (methodType === 'guide' || methodType === 'standard-pwa') {
      onNavigate({ app, view: 'guide', methodType });
    }
  };

  const handleExternalClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Не отменяем переход: ссылка открывает сайт в новой вкладке.
    if (event.defaultPrevented) return;
    window.setTimeout(onClose, 60);
  };

  return (
    <div className={styles.root}>
      <div className={styles.appHead}>
        <AppIcon src={app.icon} size={62} priority />
        <div className={styles.appHeadText}>
          <p className={styles.eyebrow}>Установка приложения</p>
          <h2 className={styles.appTitle}>{app.name}</h2>
          <p className={styles.appDeveloper}>{app.developer}</p>
        </div>
      </div>

      <div className={styles.deviceBar}>
        <span className={styles.deviceName}>
          <Smartphone size={15} strokeWidth={2.1} aria-hidden="true" />
          {device.summary}
        </span>
        <span className={styles.deviceNote}>определено на устройстве</span>
      </div>

      <p className={styles.lead}>
        Мы подобрали способы, которые работают в вашем браузере. Рекомендуемый вариант — сверху.
      </p>

      <ul className={styles.methodList}>
        {suitable.map(({ method, recommended, hint }) => {
          const Icon = METHOD_ICONS[method.type];
          const cardClass = cx(styles.methodCard, recommended && styles.methodRecommended);

          const inner = (
            <>
              <span className={styles.methodIcon} aria-hidden="true">
                <Icon size={22} strokeWidth={2} />
              </span>
              <span className={styles.methodBody}>
                <span className={styles.methodTitleRow}>
                  <strong className={styles.methodTitle}>{method.label}</strong>
                  {recommended ? <span className={styles.recommendedBadge}>Рекомендуем</span> : null}
                </span>
                <span className={styles.methodHint}>{hint}</span>
                <span className={styles.methodDescription}>{method.description}</span>
              </span>
              <span className={styles.methodTrailing} aria-hidden="true">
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
                  className={cardClass}
                  href={app.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleExternalClick}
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
                className={cardClass}
                onClick={() => handleSelect(method.type)}
              >
                {inner}
              </button>
            </li>
          );
        })}
      </ul>

      <div className={styles.honestNote}>
        <ShieldCheck size={17} strokeWidth={2.1} aria-hidden="true" />
        <p>
          Способ установки зависит от браузера и версии системы. Каталог определяет их локально и
          не запрашивает доступ к вашим аккаунтам.
        </p>
      </div>
    </div>
  );
}
