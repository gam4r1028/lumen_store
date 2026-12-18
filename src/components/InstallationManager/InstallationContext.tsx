import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AppItem, InstallMethodType } from '../../types/app';
import { detectDevice, type DeviceInfo } from '../../lib/platform';
import { useToast } from '../../contexts/ToastContext';
import { InstallationSheet } from './InstallationSheet';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

export type CatalogInstallOutcome = 'accepted' | 'dismissed' | 'unavailable';

export interface OpenInstallOptions {
  /** Открыть конкретный сценарий сразу, минуя список способов. */
  methodType?: InstallMethodType;
}

export interface ManagerState {
  app: AppItem;
  view: 'methods' | 'profile' | 'guide';
  methodType?: InstallMethodType;
}

interface InstallationContextValue {
  device: DeviceInfo;
  openInstall: (app: AppItem, options?: OpenInstallOptions) => void;
  catalogInstalled: boolean;
  catalogPromptAvailable: boolean;
  promptCatalogInstall: () => Promise<CatalogInstallOutcome>;
}

const InstallationContext = createContext<InstallationContextValue | null>(null);

export function InstallationManagerProvider({ children }: { children: ReactNode }) {
  const [device] = useState<DeviceInfo>(() => detectDevice());
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [catalogInstalled, setCatalogInstalled] = useState<boolean>(device.isStandalone);
  const [state, setState] = useState<ManagerState | null>(null);
  const { showToast } = useToast();

  // Перехватываем beforeinstallprompt для установки самого каталога «Слой».
  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      // Не даём браузеру показать свой мини-баннер — предложим установку в своём UI.
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setCatalogInstalled(true);
      setDeferredPrompt(null);
      showToast('«Слой» установлен на устройство', { tone: 'success' });
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [showToast]);

  // Режим standalone может включиться после установки без перезагрузки.
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(display-mode: standalone)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setCatalogInstalled(true);
    };
    media.addEventListener?.('change', handleChange);
    return () => media.removeEventListener?.('change', handleChange);
  }, []);

  const closeInstall = useCallback(() => setState(null), []);

  const backToMethods = useCallback(() => {
    setState((current) =>
      current ? { app: current.app, view: 'methods', methodType: undefined } : current,
    );
  }, []);

  const openInstall = useCallback(
    (app: AppItem, options: OpenInstallOptions = {}) => {
      const requested = options.methodType;
      const hasMethod = requested
        ? app.installationMethods.some((method) => method.type === requested)
        : false;

      if (requested === 'original-pwa' && hasMethod) {
        // Прямой переход на официальный сайт разработчика.
        window.open(app.originalUrl, '_blank', 'noopener,noreferrer');
        return;
      }

      if (requested === 'ios-profile' && hasMethod && device.platform === 'ios') {
        setState({ app, view: 'profile', methodType: 'ios-profile' });
        return;
      }

      if (requested === 'guide' && hasMethod) {
        setState({ app, view: 'guide', methodType: 'guide' });
        return;
      }

      if (requested === 'standard-pwa' && hasMethod) {
        // Внутри getInstallGuide есть отдельный фоллбэк для iOS.
        setState({ app, view: 'guide', methodType: 'standard-pwa' });
        return;
      }

      setState({ app, view: 'methods' });
    },
    [device.platform],
  );

  const promptCatalogInstall = useCallback(async (): Promise<CatalogInstallOutcome> => {
    if (!deferredPrompt || catalogInstalled) return 'unavailable';
    const promptEvent = deferredPrompt;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      setDeferredPrompt(null);
      if (choice.outcome === 'accepted') {
        setCatalogInstalled(true);
        return 'accepted';
      }
      return 'dismissed';
    } catch {
      setDeferredPrompt(null);
      return 'unavailable';
    }
  }, [deferredPrompt, catalogInstalled]);

  const value = useMemo<InstallationContextValue>(
    () => ({
      device,
      openInstall,
      catalogInstalled,
      catalogPromptAvailable: Boolean(deferredPrompt) && !catalogInstalled,
      promptCatalogInstall,
    }),
    [device, openInstall, catalogInstalled, deferredPrompt, promptCatalogInstall],
  );

  return (
    <InstallationContext.Provider value={value}>
      {children}
      <InstallationSheet
        state={state}
        device={device}
        onClose={closeInstall}
        onBack={backToMethods}
        onNavigate={setState}
      />
    </InstallationContext.Provider>
  );
}

export function useInstallation(): InstallationContextValue {
  const context = useContext(InstallationContext);
  if (!context) {
    throw new Error('useInstallation должен использоваться внутри InstallationManagerProvider');
  }
  return context;
}
