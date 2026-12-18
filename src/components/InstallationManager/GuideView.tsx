import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  CircleAlert,
  Copy,
  Info,
  Link2,
  ListChecks,
} from 'lucide-react';
import type { AppItem, InstallMethodType } from '../../types/app';
import type { DeviceInfo } from '../../lib/platform';
import { getHostname, pluralize } from '../../lib/format';
import { getInstallGuide, METHOD_TYPE_LABELS } from '../../lib/install';
import { AppIcon } from '../AppIcon/AppIcon';
import { useToast } from '../../contexts/ToastContext';
import styles from './InstallationManager.module.css';

interface GuideViewProps {
  app: AppItem;
  device: DeviceInfo;
  methodType: InstallMethodType;
  onBack: () => void;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Ниже — резервный способ для браузеров без Clipboard API.
  }

  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    area.style.pointerEvents = 'none';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function GuideView({ app, device, methodType, onBack }: GuideViewProps) {
  const guide = useMemo(() => getInstallGuide(app, methodType, device), [app, methodType, device]);
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();
  const host = useMemo(() => getHostname(app.originalUrl), [app.originalUrl]);
  const isBrowserInstall = methodType === 'standard-pwa';
  const eyebrow = isBrowserInstall ? 'Установка из браузера' : METHOD_TYPE_LABELS.guide;

  const handleCopy = async () => {
    const ok = await copyToClipboard(app.originalUrl);
    if (ok) {
      setCopied(true);
      showToast('Ссылка скопирована', { tone: 'success' });
      window.setTimeout(() => setCopied(false), 2400);
    } else {
      showToast('Не удалось скопировать. Скопируйте адрес вручную.', { tone: 'error' });
    }
  };

  return (
    <div className={styles.root}>
      <button type="button" className={styles.backLink} onClick={onBack}>
        <ChevronLeft size={18} strokeWidth={2.3} aria-hidden="true" />
        Способы установки
      </button>

      <div className={styles.guideHead}>
        <AppIcon src={app.icon} size={64} priority />
        <div className={styles.guideHeadText}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h2 className={styles.guideTitle}>{guide.title}</h2>
        </div>
      </div>

      <p className={styles.guideIntro}>{guide.intro}</p>

      {guide.notice ? (
        <div
          className={guide.notice.tone === 'warning' ? styles.noticeWarning : styles.noticeInfo}
          role="note"
        >
          <span className={styles.noticeIcon} aria-hidden="true">
            {guide.notice.tone === 'warning' ? (
              <CircleAlert size={19} strokeWidth={2.2} />
            ) : (
              <Info size={19} strokeWidth={2.2} />
            )}
          </span>
          <div>
            <h3 className={styles.noticeTitle}>{guide.notice.title}</h3>
            <p className={styles.noticeText}>{guide.notice.text}</p>
          </div>
        </div>
      ) : null}

      <section className={styles.linkCard} aria-label="Ссылка на официальный сайт">
        <span className={styles.linkCardIcon} aria-hidden="true">
          <Link2 size={18} strokeWidth={2.2} />
        </span>
        <div className={styles.linkCardBody}>
          <span className={styles.linkCardLabel}>Официальный сайт</span>
          <span className={styles.linkCardUrl}>{app.originalUrl}</span>
        </div>
        <button
          type="button"
          className={styles.copyButton}
          onClick={handleCopy}
          aria-label={copied ? 'Ссылка скопирована' : 'Скопировать ссылку'}
        >
          {copied ? (
            <CheckCircle2 size={19} strokeWidth={2.3} aria-hidden="true" />
          ) : (
            <Copy size={18} strokeWidth={2.2} aria-hidden="true" />
          )}
        </button>
      </section>

      <section aria-label="Шаги установки">
        <h3 className={styles.sectionTitle}>
          <ListChecks size={18} strokeWidth={2.2} aria-hidden="true" />
          {guide.steps.length} {pluralize(guide.steps.length, ['шаг', 'шага', 'шагов'])} до приложения
        </h3>
        <ol className={styles.profileSteps}>
          {guide.steps.map((step, index) => (
            <li key={`${step.title}-${index}`} className={styles.profileStep}>
              <span className={styles.stepNumber} aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h4 className={styles.profileStepTitle}>{step.title}</h4>
                {step.text ? <p className={styles.profileStepText}>{step.text}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {isBrowserInstall ? (
        <div className={styles.honestNote}>
          <Info size={17} strokeWidth={2.1} aria-hidden="true" />
          <p>
            Браузер разрешает показать системное окно установки только для того сайта, который открыт
            сейчас. Поэтому «Слой» открывает официальный сайт {app.name}, а затем вы устанавливаете
            приложение его средствами — без сторонних программ и обёрток.
          </p>
        </div>
      ) : (
        <div className={styles.honestNote}>
          <Info size={17} strokeWidth={2.1} aria-hidden="true" />
          <p>
            Интерфейс сайта может отличаться от описанного. Если пункта «Установить приложение» нет,
            обновите браузер или откройте {host} в Chrome, Safari или Edge последней версии.
          </p>
        </div>
      )}

      <div className={styles.actionStack}>
        <a
          className={styles.primaryButton}
          href={app.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Открыть {host}
          <ArrowUpRight size={19} strokeWidth={2.4} aria-hidden="true" />
        </a>
        <button type="button" className={styles.secondaryButton} onClick={handleCopy}>
          {copied ? (
            <CheckCircle2 size={18} strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <Copy size={18} strokeWidth={2.2} aria-hidden="true" />
          )}
          {copied ? 'Ссылка скопирована' : 'Скопировать ссылку'}
        </button>
      </div>
    </div>
  );
}
