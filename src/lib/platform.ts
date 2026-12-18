import type { BrowserId, Platform } from '../types/app';

export interface DeviceInfo {
  platform: Platform;
  browser: BrowserId;
  formFactor: 'phone' | 'tablet' | 'desktop';
  /** Короткое имя устройства: iPhone, iPad, Android или Компьютер. */
  deviceName: string;
  browserLabel: string;
  osLabel: string;
  /** Готовая строка для интерфейса: «iPhone · Safari». */
  summary: string;
  isStandalone: boolean;
  isInAppBrowser: boolean;
  supportsBeforeInstallPrompt: boolean;
  isTouch: boolean;
}

interface UserAgentDataLike {
  platform?: string;
  mobile?: boolean;
}

interface NavigatorWithExtras extends Navigator {
  standalone?: boolean;
  userAgentData?: UserAgentDataLike;
}

const BROWSER_LABELS: Record<BrowserId, string> = {
  safari: 'Safari',
  chrome: 'Chrome',
  edge: 'Edge',
  firefox: 'Firefox',
  samsung: 'Samsung Internet',
  opera: 'Opera',
  yandex: 'Яндекс Браузер',
  other: 'браузер',
};

const CHROMIUM_BROWSERS: BrowserId[] = ['chrome', 'edge', 'samsung', 'opera', 'yandex'];

function detectBrowser(ua: string): BrowserId {
  if (/Edg(?:e|A|iOS)?\//i.test(ua)) return 'edge';
  if (/SamsungBrowser\//i.test(ua)) return 'samsung';
  if (/OPR\/|Opera\//i.test(ua)) return 'opera';
  if (/YaBrowser\//i.test(ua)) return 'yandex';
  if (/CriOS\//i.test(ua)) return 'chrome';
  if (/FxiOS\//i.test(ua)) return 'firefox';
  if (/Firefox\//i.test(ua)) return 'firefox';
  if (/Chrome\/|Chromium\//i.test(ua)) return 'chrome';
  if (/Safari\//i.test(ua) && /Version\//i.test(ua)) return 'safari';
  // На iOS все браузеры используют WebKit, но токен Safari может отсутствовать.
  if (/Safari\//i.test(ua)) return 'safari';
  return 'other';
}

export function detectDevice(
  nav: NavigatorWithExtras | undefined = typeof navigator !== 'undefined'
    ? (navigator as NavigatorWithExtras)
    : undefined,
  win: Window | undefined = typeof window !== 'undefined' ? window : undefined,
): DeviceInfo {
  const ua = nav?.userAgent ?? '';
  const platformHint = (nav?.userAgentData?.platform || nav?.platform || '').toLowerCase();
  const maxTouchPoints = nav?.maxTouchPoints ?? 0;
  const isTouch = maxTouchPoints > 0 || /Mobile|Tablet|Android|iPhone|iPad/i.test(ua);

  // Feature detection: iPadOS 13+ в режиме планшета представляется как Mac.
  const isIpadOs = /Macintosh/i.test(ua) && maxTouchPoints > 1;
  const isIosUa = /iPad|iPhone|iPod/i.test(ua) || platformHint === 'ios' || platformHint === 'iphone' || platformHint === 'ipad';
  const isMacLikeIpad = (platformHint === 'macintel' || platformHint === 'macintosh') && maxTouchPoints > 1;
  const isIos = isIosUa || isIpadOs || isMacLikeIpad;
  const isAndroid = /Android/i.test(ua) || platformHint === 'android';

  const platform: Platform = isIos ? 'ios' : isAndroid ? 'android' : 'desktop';
  const browser = detectBrowser(ua);
  const isIphone = /iPhone|iPod/i.test(ua);

  const formFactor: DeviceInfo['formFactor'] = isIos
    ? isIphone
      ? 'phone'
      : 'tablet'
    : isAndroid
      ? /Mobile/i.test(ua)
        ? 'phone'
        : 'tablet'
      : 'desktop';

  const deviceName = isIos
    ? isIphone
      ? 'iPhone'
      : 'iPad'
    : isAndroid
      ? formFactor === 'tablet'
        ? 'Android-планшет'
        : 'Android'
      : 'Компьютер';

  let osName = 'Система';
  let osVersion = '';
  if (isIos) {
    osName = isIphone ? 'iOS' : 'iPadOS';
    const match = ua.match(/(?:OS|CPU OS) (\d+)[._](\d+)/i);
    if (match) osVersion = `${match[1]}.${match[2]}`;
  } else if (isAndroid) {
    osName = 'Android';
    osVersion = ua.match(/Android\s+(\d+(?:\.\d+)?)/i)?.[1] ?? '';
  } else if (/Mac OS X/i.test(ua) || platformHint === 'macos' || platformHint === 'macintel') {
    osName = 'macOS';
    const match = ua.match(/Mac OS X (\d+)[._](\d+)/i);
    if (match) osVersion = `${match[1]}.${match[2]}`;
  } else if (/Windows/i.test(ua) || platformHint === 'windows') {
    osName = 'Windows';
    osVersion = /Windows NT 10/i.test(ua) ? '10/11' : '';
  } else if (/Linux/i.test(ua) || platformHint === 'linux') {
    osName = 'Linux';
  } else if (/CrOS/i.test(ua)) {
    osName = 'ChromeOS';
  }

  const osLabel = osVersion ? `${osName} ${osVersion}` : osName;
  const browserLabel = BROWSER_LABELS[browser];
  const isInAppBrowser = /FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Snapchat/i.test(ua);
  const isChromium = CHROMIUM_BROWSERS.includes(browser) && !isIos;

  const isStandalone = Boolean(
    win?.matchMedia?.('(display-mode: standalone)').matches ||
      win?.matchMedia?.('(display-mode: fullscreen)').matches ||
      nav?.standalone === true,
  );

  // beforeinstallprompt есть только в Chromium-браузерах (кроме iOS).
  // Проверяем и наличие события, и Service Worker, иначе используем UA-фоллбэк.
  const hasServiceWorker = typeof nav !== 'undefined' && 'serviceWorker' in nav;
  const hasBeforeInstallHandler =
    typeof win !== 'undefined' && 'onbeforeinstallprompt' in win;
  const supportsBeforeInstallPrompt =
    !isIos && isChromium && hasServiceWorker && (hasBeforeInstallHandler || browser === 'chrome' || browser === 'edge');

  return {
    platform,
    browser,
    formFactor,
    deviceName,
    browserLabel,
    osLabel,
    summary: `${deviceName} · ${browserLabel}`,
    isStandalone,
    isInAppBrowser,
    supportsBeforeInstallPrompt,
    isTouch,
  };
}
