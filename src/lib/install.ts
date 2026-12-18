import type { AppItem, InstallMethodType, InstallationMethod } from '../types/app';
import type { DeviceInfo } from './platform';
import { getHostname } from './format';

export interface SuitableMethod {
  method: InstallationMethod;
  recommended: boolean;
  hint: string;
}

export interface GuideStep {
  title: string;
  text?: string;
}

export interface InstallNotice {
  tone: 'info' | 'warning';
  title: string;
  text: string;
}

export interface InstallGuide {
  title: string;
  intro: string;
  steps: GuideStep[];
  notice?: InstallNotice;
}

export const METHOD_TYPE_LABELS: Record<InstallMethodType, string> = {
  'original-pwa': 'Оригинальная PWA',
  'ios-profile': 'Профиль iOS (Web Clip)',
  guide: 'Пошаговая инструкция',
  'standard-pwa': 'Установка из браузера',
};

export function supportsStandardPwa(app: AppItem): boolean {
  return Boolean(app.pwa.https && app.pwa.manifest && app.pwa.serviceWorker);
}

function isStandardBrowserSupported(device: DeviceInfo): boolean {
  if (device.isInAppBrowser) return false;
  if (device.platform === 'ios') return false;

  if (device.platform === 'android') {
    return ['chrome', 'samsung', 'opera', 'yandex', 'edge'].includes(device.browser);
  }

  return ['chrome', 'edge', 'opera', 'yandex', 'safari'].includes(device.browser);
}

export function isMethodAvailable(
  type: InstallMethodType,
  app: AppItem,
  device: DeviceInfo,
): boolean {
  switch (type) {
    case 'original-pwa':
      return app.originalUrl.startsWith('https://') || app.originalUrl.startsWith('http://');
    case 'ios-profile':
      return device.platform === 'ios';
    case 'guide':
      return true;
    case 'standard-pwa':
      return supportsStandardPwa(app) && isStandardBrowserSupported(device);
    default:
      return false;
  }
}

function methodPriority(type: InstallMethodType, device: DeviceInfo): number {
  if (device.platform === 'ios') {
    return { guide: 0, 'original-pwa': 1, 'ios-profile': 2, 'standard-pwa': 9 }[type];
  }

  const standardSupported = isStandardBrowserSupported(device) && !device.isInAppBrowser;
  if (standardSupported) {
    return { 'standard-pwa': 0, 'original-pwa': 1, guide: 2, 'ios-profile': 9 }[type];
  }

  return { 'original-pwa': 0, guide: 1, 'standard-pwa': 9, 'ios-profile': 9 }[type];
}

function getMethodHint(type: InstallMethodType, device: DeviceInfo): string {
  switch (type) {
    case 'original-pwa':
      return 'Официальный сайт разработчика — откроется в новой вкладке';
    case 'ios-profile':
      return 'Web Clip для iPhone и iPad. Это не полноценная PWA';
    case 'guide':
      if (device.platform === 'ios') {
        return 'Safari → Поделиться → На экран «Домой»';
      }
      if (device.platform === 'android') {
        return 'Меню браузера → Установить приложение';
      }
      if (device.platform === 'desktop' && device.browser === 'safari') {
        return 'Safari → Файл → Добавить в Dock';
      }
      return 'Короткая инструкция для вашего браузера';
    case 'standard-pwa':
      if (device.platform === 'desktop' && device.browser === 'safari') {
        return 'Safari → Файл → Добавить в Dock';
      }
      return 'Установка средствами браузера, без сторонних программ';
    default:
      return '';
  }
}

/**
 * Возвращает только подходящие для текущего устройства способы установки,
 * отсортированные по приоритету. Первый способ помечается как рекомендуемый.
 */
export function getSuitableMethods(app: AppItem, device: DeviceInfo): SuitableMethod[] {
  const methods = app.installationMethods
    .filter((method) => isMethodAvailable(method.type, app, device))
    .sort((a, b) => methodPriority(a.type, device) - methodPriority(b.type, device));

  return methods.map((method, index) => ({
    method,
    recommended: index === 0,
    hint: getMethodHint(method.type, device),
  }));
}

const SAFARI_IOS_STEPS: GuideStep[] = [
  {
    title: 'Откройте сайт в Safari',
    text: 'Именно Safari на iPhone и iPad умеет добавлять веб-приложения на экран «Домой».',
  },
  {
    title: 'Нажмите «Поделиться»',
    text: 'Это квадрат со стрелкой вверх на нижней панели Safari.',
  },
  {
    title: 'Выберите «На экран „Домой“»',
    text: 'Пролистайте список действий вниз. Если пункта нет — сначала прокрутите страницу сайта до конца.',
  },
  {
    title: 'Нажмите «Добавить»',
    text: 'Значок появится среди приложений на экране «Домой» и будет открываться без адресной строки.',
  },
];

const ANDROID_STEPS: GuideStep[] = [
  {
    title: 'Откройте сайт в браузере',
    text: 'Лучше всего подойдёт Chrome, Edge или Samsung Internet.',
  },
  {
    title: 'Откройте меню браузера',
    text: 'Нажмите кнопку ⋮ или ☰ в правом верхнем углу.',
  },
  {
    title: 'Выберите «Установить приложение»',
    text: 'В некоторых браузерах пункт называется «Добавить на главный экран».',
  },
  {
    title: 'Подтвердите установку',
    text: 'Через пару секунд значок появится на главном экране и в списке приложений.',
  },
];

const DESKTOP_CHROMIUM_STEPS: GuideStep[] = [
  {
    title: 'Откройте сайт в браузере',
    text: 'Подойдут Chrome, Edge, Opera или Яндекс Браузер на компьютере.',
  },
  {
    title: 'Нажмите значок установки',
    text: 'Он находится справа в адресной строке и выглядит как экран со стрелкой вниз.',
  },
  {
    title: 'Если значка нет — откройте меню',
    text: 'В Chrome: ⋮ → «Установить страницу как приложение». В Edge: «Приложения» → «Установить этот сайт как приложение».',
  },
  {
    title: 'Подтвердите установку',
    text: 'Приложение появится в отдельном окне, в Dock, меню «Пуск» или на рабочем столе.',
  },
];

const SAFARI_MAC_STEPS: GuideStep[] = [
  {
    title: 'Откройте сайт в Safari',
    text: 'Понадобится Safari 17 или новее на macOS Sonoma или новее.',
  },
  {
    title: 'В меню «Файл» выберите «Добавить в Dock»',
    text: 'Safari создаст веб-приложение и предложит добавить его в Dock.',
  },
  {
    title: 'Нажмите «Добавить»',
    text: 'Приложение будет открываться в отдельном окне без панели вкладок.',
  },
];

const FIREFOX_DESKTOP_STEPS: GuideStep[] = [
  {
    title: 'Откройте сайт в поддерживаемом браузере',
    text: 'Настольный Firefox не устанавливает PWA. Используйте Chrome, Edge или Safari 17+.',
  },
  {
    title: 'Установите приложение по инструкции браузера',
    text: 'После открытия сайта в Chrome или Edge нажмите значок установки в адресной строке.',
  },
];

const IN_APP_NOTICE: InstallNotice = {
  tone: 'warning',
  title: 'Вы открыли каталог во встроенном браузере',
  text: 'Встроенные браузеры мессенджеров часто блокируют установку. Скопируйте ссылку и откройте её в Safari, Chrome или другом системном браузере.',
};

function getIosGuide(app: AppItem, device: DeviceInfo, preferFallbackNotice = false): InstallGuide {
  if (device.isInAppBrowser) {
    return {
      title: 'Установка на iPhone или iPad',
      intro: `Сначала откройте ${getHostname(app.originalUrl)} в Safari, затем добавьте приложение на экран «Домой».`,
      notice: IN_APP_NOTICE,
      steps: [
        { title: 'Скопируйте ссылку', text: 'Нажмите кнопку копирования ниже — адрес сайта сохранится в буфере обмена.' },
        { title: 'Откройте Safari', text: 'Вставьте ссылку в адресную строку Safari и дождитесь загрузки страницы.' },
        ...SAFARI_IOS_STEPS.slice(1),
      ],
    };
  }

  if (device.browser !== 'safari') {
    return {
      title: 'Установка на iPhone или iPad',
      intro: `На iPhone и iPad приложения добавляются на экран «Домой» только из Safari. Откройте ${getHostname(app.originalUrl)} в Safari.`,
      notice: {
        tone: 'warning',
        title: `${device.browserLabel} на iPhone не устанавливает PWA`,
        text: 'Все браузеры на iOS работают на движке Safari, но функция «На экран „Домой“» доступна только в самом Safari. Скопируйте ссылку и вставьте её в Safari.',
      },
      steps: [
        { title: 'Скопируйте ссылку', text: 'Кнопка копирования находится под адресом сайта.' },
        { title: 'Откройте Safari и вставьте ссылку', text: 'Дождитесь полной загрузки страницы.' },
        ...SAFARI_IOS_STEPS.slice(1),
      ],
    };
  }

  return {
    title: 'Установка на iPhone или iPad',
    intro: `Добавьте ${app.name} на экран «Домой» за четыре шага. После этого приложение будет открываться в полноэкранном режиме.`,
    notice: preferFallbackNotice
      ? {
          tone: 'info',
          title: 'В iOS нет автоматического запроса установки',
          text: 'Событие beforeinstallprompt в Safari не поддерживается, поэтому используется штатный способ: «Поделиться» → «На экран „Домой“».',
        }
      : undefined,
    steps: SAFARI_IOS_STEPS,
  };
}

export function getInstallGuide(
  app: AppItem,
  methodType: InstallMethodType,
  device: DeviceInfo,
): InstallGuide {
  if (methodType === 'standard-pwa' && device.platform === 'ios') {
    return getIosGuide(app, device, true);
  }

  if (methodType === 'standard-pwa') {
    if (device.isInAppBrowser) {
      return {
        title: 'Установка из браузера',
        intro: `Откройте ${getHostname(app.originalUrl)} в системном браузере, чтобы установить приложение.`,
        notice: IN_APP_NOTICE,
        steps: ANDROID_STEPS,
      };
    }

    if (device.platform === 'android') {
      return {
        title: 'Установка из браузера',
        intro: `Откроем официальный сайт ${app.name}. Браузер сам предложит установить приложение или покажет пункт в меню.`,
        steps: ANDROID_STEPS,
      };
    }

    if (device.platform === 'desktop' && device.browser === 'safari') {
      return {
        title: 'Установка в Safari на Mac',
        intro: `Safari добавляет ${app.name} в Dock как отдельное веб-приложение.`,
        steps: SAFARI_MAC_STEPS,
      };
    }

    if (device.platform === 'desktop') {
      return {
        title: 'Установка из браузера',
        intro: `Откроем официальный сайт ${app.name}. Установите его как отдельное приложение через значок в адресной строке или меню браузера.`,
        steps: DESKTOP_CHROMIUM_STEPS,
      };
    }
  }

  // methodType === 'guide' или фоллбэк
  if (device.platform === 'ios') {
    return getIosGuide(app, device);
  }

  if (device.isInAppBrowser) {
    return {
      title: 'Пошаговая инструкция',
      intro: `Откройте ${getHostname(app.originalUrl)} в системном браузере, чтобы установить ${app.name}.`,
      notice: IN_APP_NOTICE,
      steps: device.platform === 'android' ? ANDROID_STEPS : DESKTOP_CHROMIUM_STEPS,
    };
  }

  if (device.platform === 'android') {
    return {
      title: 'Установка на Android',
      intro: `Добавьте ${app.name} на главный экран через меню браузера.`,
      steps: ANDROID_STEPS,
    };
  }

  if (device.browser === 'safari') {
    return {
      title: 'Установка в Safari на Mac',
      intro: `Добавьте ${app.name} в Dock как веб-приложение Safari.`,
      steps: SAFARI_MAC_STEPS,
    };
  }

  if (device.browser === 'firefox') {
    return {
      title: 'Установка на компьютере',
      intro: `Настольный Firefox не поддерживает установку PWA, но ${app.name} отлично работает в Chrome, Edge или Safari.`,
      notice: {
        tone: 'warning',
        title: 'Firefox для компьютера не устанавливает PWA',
        text: 'Откройте сайт в Chrome, Edge или Safari 17+, чтобы добавить приложение в Dock, меню «Пуск» или на рабочий стол.',
      },
      steps: FIREFOX_DESKTOP_STEPS,
    };
  }

  return {
    title: 'Установка на компьютере',
    intro: `Установите ${app.name} как приложение через меню браузера.`,
    steps: DESKTOP_CHROMIUM_STEPS,
  };
}
