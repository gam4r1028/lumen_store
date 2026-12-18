import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  Download,
  Info,
  LoaderCircle,
  TriangleAlert,
} from 'lucide-react';
import type { AppItem } from '../../types/app';
import { assetUrl } from '../../lib/assets';
import { formatBytes, getHostname } from '../../lib/format';
import {
  buildProfileFilename,
  buildWebClipProfile,
  downloadBlob,
  type WebClipProfile,
} from '../../lib/profile';
import { AppIcon } from '../AppIcon/AppIcon';
import { useToast } from '../../contexts/ToastContext';
import styles from './InstallationManager.module.css';

interface ProfileViewProps {
  app: AppItem;
  onBack: () => void;
}

async function fetchPngBase64(appId: string): Promise<string | undefined> {
  try {
    const response = await fetch(assetUrl(`apps/icons/${appId}.png`));
    if (!response.ok) return undefined;
    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = '';
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      const chunk = bytes.subarray(offset, offset + chunkSize);
      binary += String.fromCharCode(...chunk);
    }
    return btoa(binary);
  } catch {
    // Профиль корректен и без встроенной иконки — iOS подставит стандартную.
    return undefined;
  }
}

const PROFILE_STEPS = [
  {
    title: 'Скачайте файл профиля',
    text: 'Нажмите кнопку ниже. Safari сохранит файл в «Файлы» → «Загрузки» или сразу предложит открыть его.',
  },
  {
    title: 'Откройте настройки профиля',
    text: 'Перейдите в «Настройки» → «Профиль загружен» (или «Основные» → «VPN и управление устройством»).',
  },
  {
    title: 'Нажмите «Установить»',
    text: 'Введите пароль устройства и подтвердите установку. iOS покажет, что профиль не подписан, — это ожидаемо.',
  },
  {
    title: 'Вернитесь на экран «Домой»',
    text: 'Рядом с приложениями появится значок с названием приложения. Он открывает сайт в полноэкранном режиме.',
  },
];

export function ProfileView({ app, onBack }: ProfileViewProps) {
  const [isPreparing, setIsPreparing] = useState(false);
  const [downloaded, setDownloaded] = useState<WebClipProfile | null>(null);
  const { showToast } = useToast();
  const filename = useMemo(() => buildProfileFilename(app.id), [app.id]);

  const handleDownload = async () => {
    if (isPreparing) return;
    setIsPreparing(true);
    try {
      const iconPngBase64 = await fetchPngBase64(app.id);
      const profile = buildWebClipProfile(app, { iconPngBase64 });
      downloadBlob(profile.content, profile.filename, profile.mime);
      setDownloaded(profile);
      showToast('Профиль .mobileconfig сохранён', { tone: 'success' });
    } catch {
      showToast('Не удалось подготовить профиль. Попробуйте ещё раз.', { tone: 'error' });
    } finally {
      setIsPreparing(false);
    }
  };

  return (
    <div className={styles.root}>
      <button type="button" className={styles.backLink} onClick={onBack}>
        <ChevronLeft size={18} strokeWidth={2.3} aria-hidden="true" />
        Способы установки
      </button>

      <div className={styles.profileHead}>
        <AppIcon src={app.icon} size={78} priority />
        <div className={styles.profileHeadText}>
          <p className={styles.eyebrow}>Профиль iOS · Web Clip</p>
          <h2 className={styles.profileTitle}>{app.name}</h2>
          <a
            className={styles.domainLink}
            href={app.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {getHostname(app.originalUrl)}
            <ArrowUpRight size={14} strokeWidth={2.3} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className={styles.warningCard} role="note">
        <span className={styles.warningIcon} aria-hidden="true">
          <TriangleAlert size={20} strokeWidth={2.2} />
        </span>
        <div>
          <h3 className={styles.warningTitle}>Это Web Clip, а не полноценная PWA</h3>
          <p className={styles.warningText}>
            Профиль создаёт ярлык на экране «Домой» и открывает сайт в полноэкранном режиме. Но он
            не даёт офлайн-режим service worker, push-уведомления и установку по manifest. Если
            нужна настоящая PWA, выберите установку через Safari.
          </p>
        </div>
      </div>

      <section className={styles.panel} aria-label="Содержимое профиля">
        <h3 className={styles.panelTitle}>Что будет в профиле</h3>
        <dl className={styles.kvList}>
          <div>
            <dt>Имя на экране</dt>
            <dd>{app.name}</dd>
          </div>
          <div>
            <dt>Адрес</dt>
            <dd className={styles.breakAnywhere}>{app.originalUrl}</dd>
          </div>
          <div>
            <dt>Тип payload</dt>
            <dd>
              <code>com.apple.webClip.managed</code>
            </dd>
          </div>
          <div>
            <dt>Организация</dt>
            <dd>Слой</dd>
          </div>
          <div>
            <dt>Файл</dt>
            <dd>
              <code>{filename}</code>
            </dd>
          </div>
        </dl>
      </section>

      <section aria-label="Как установить профиль">
        <h3 className={styles.sectionTitle}>Как установить профиль</h3>
        <ol className={styles.profileSteps}>
          {PROFILE_STEPS.map((step, index) => (
            <li key={step.title} className={styles.profileStep}>
              <span className={styles.stepNumber} aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h4 className={styles.profileStepTitle}>{step.title}</h4>
                <p className={styles.profileStepText}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className={styles.honestNote}>
        <Info size={17} strokeWidth={2.1} aria-hidden="true" />
        <p>
          Профиль собирается прямо в вашем браузере и никуда не отправляется. Он не подписан
          сертификатом разработчика, поэтому iOS покажет предупреждение о непроверенном профиле.
          Удалить его можно в «Настройках» → «VPN и управление устройством».
        </p>
      </div>

      <div className={styles.actionStack}>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleDownload}
          disabled={isPreparing}
        >
          {isPreparing ? (
            <LoaderCircle size={18} strokeWidth={2.3} className={styles.spinner} aria-hidden="true" />
          ) : (
            <Download size={18} strokeWidth={2.3} aria-hidden="true" />
          )}
          {isPreparing
            ? 'Готовим файл…'
            : downloaded
              ? 'Скачать .mobileconfig ещё раз'
              : 'Скачать .mobileconfig'}
        </button>

        {downloaded ? (
          <div className={styles.successNote} role="status">
            <CheckCircle2 size={18} strokeWidth={2.3} aria-hidden="true" />
            <div>
              <strong>{downloaded.filename}</strong>
              <span>{formatBytes(downloaded.bytes)} · создан на этом устройстве</span>
            </div>
          </div>
        ) : null}

        <a
          className={styles.secondaryButton}
          href={app.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Открыть оригинальный сайт
          <ArrowUpRight size={18} strokeWidth={2.2} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
