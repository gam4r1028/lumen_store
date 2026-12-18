import { Download, MonitorSmartphone, Share, Smartphone } from 'lucide-react';
import { useInstallation } from '../InstallationManager/InstallationContext';
import { useToast } from '../../contexts/ToastContext';
import { BrandMark } from '../BrandMark/BrandMark';
import styles from './InstallCatalogBanner.module.css';

function getManualHint(
  platform: 'ios' | 'android' | 'desktop',
  browser: string,
  inApp: boolean,
): { icon: typeof Smartphone; title: string; text: string } {
  if (inApp) {
    return {
      icon: Smartphone,
      title: 'Откройте каталог в системном браузере',
      text: 'Встроенные браузеры мессенджеров не устанавливают приложения. Скопируйте адрес и откройте его в Safari, Chrome или другом браузере.',
    };
  }

  if (platform === 'ios') {
    return {
      icon: Share,
      title: browser === 'safari' ? 'Safari → Поделиться → На экран «Домой»' : 'Откройте каталог в Safari',
      text:
        browser === 'safari'
          ? 'Нажмите «Поделиться» (квадрат со стрелкой вверх), пролистайте до «На экран „Домой“» и выберите «Добавить».'
          : 'На iPhone и iPad на экран «Домой» добавляет только Safari. Скопируйте адрес страницы и вставьте его в Safari.',
    };
  }

  if (platform === 'android') {
    const chromium = ['chrome', 'edge', 'samsung', 'opera', 'yandex'].includes(browser);
    return {
      icon: Download,
      title: chromium ? 'Меню браузера → Установить приложение' : 'Откройте каталог в Chrome',
      text: chromium
        ? 'Нажмите ⋮ в правом верхнем углу и выберите «Установить приложение» или «Добавить на главный экран».'
        : 'Чтобы установить каталог одним нажатием, откройте его в Chrome, Edge или Samsung Internet.',
    };
  }

  if (browser === 'safari') {
    return {
      icon: MonitorSmartphone,
      title: 'Safari → Файл → Добавить в Dock',
      text: 'В Safari 17+ на macOS каталог добавляется в Dock как отдельное веб-приложение.',
    };
  }

  if (browser === 'firefox') {
    return {
      icon: Download,
      title: 'Откройте каталог в Chrome или Edge',
      text: 'Настольный Firefox не устанавливает PWA. В Chrome или Edge нажмите значок установки в адресной строке.',
    };
  }

  return {
    icon: Download,
    title: 'Значок установки в адресной строке',
    text: 'В Chrome, Edge, Opera или Яндекс Браузере нажмите значок экрана со стрелкой вниз справа от адреса сайта.',
  };
}

/**
 * Карточка установки самого каталога «Слой». Здесь beforeinstallprompt работает
 * по назначению: событие относится к текущему сайту и открывает системное окно.
 */
export function InstallCatalogBanner() {
  const { device, catalogInstalled, catalogPromptAvailable, promptCatalogInstall } = useInstallation();
  const { showToast } = useToast();

  if (catalogInstalled) {
    return (
      <div className={styles.installed} role="status">
        <span className={styles.installedIcon} aria-hidden="true">
          <BrandMark size={26} />
        </span>
        <div>
          <p className={styles.installedTitle}>«Слой» уже установлен</p>
          <p className={styles.installedText}>Вы открываете каталог как приложение.</p>
        </div>
      </div>
    );
  }

  const manual = getManualHint(device.platform, device.browser, device.isInAppBrowser);

  const handleInstall = async () => {
    const outcome = await promptCatalogInstall();
    if (outcome === 'dismissed') {
      showToast('Установка отменена — можно попробовать снова');
    } else if (outcome === 'unavailable') {
      showToast('Браузер не показал окно установки. Воспользуйтесь подсказкой ниже.');
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <span className={styles.logo} aria-hidden="true">
          <BrandMark size={34} />
        </span>
        <div className={styles.headText}>
          <p className={styles.eyebrow}>Каталог как приложение</p>
          <h2 className={styles.title}>«Слой» на главном экране</h2>
        </div>
      </div>
      <p className={styles.text}>
        Каталог сам является полноценной PWA: открывается в отдельном окне, кэширует страницы и
        работает без сети.
      </p>

      {catalogPromptAvailable ? (
        <button type="button" className={styles.installButton} onClick={handleInstall}>
          <Download size={18} strokeWidth={2.4} aria-hidden="true" />
          Установить «Слой»
        </button>
      ) : (
        <div className={styles.hint}>
          <span className={styles.hintIcon} aria-hidden="true">
            <manual.icon size={19} strokeWidth={2.2} />
          </span>
          <div className={styles.hintText}>
            <strong>{manual.title}</strong>
            <span>{manual.text}</span>
          </div>
        </div>
      )}
      <p className={styles.foot}>
        {catalogPromptAvailable
          ? 'Откроется системное окно установки вашего браузера.'
          : 'Системное окно установки появляется не в каждом браузере — это нормально.'}
      </p>
    </div>
  );
}
