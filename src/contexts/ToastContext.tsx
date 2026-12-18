import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { cx } from '../lib/format';
import styles from './Toast.module.css';

type ToastTone = 'default' | 'success' | 'error';

interface ToastOptions {
  tone?: ToastTone;
  duration?: number;
}

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (message: string, options?: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const timerRef = useRef<number | null>(null);
  const idRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const showToast = useCallback(
    (message: string, options: ToastOptions = {}) => {
      clearTimer();
      idRef.current += 1;
      const next: ToastItem = {
        id: idRef.current,
        message,
        tone: options.tone ?? 'default',
      };
      setToast(next);
      timerRef.current = window.setTimeout(
        () => setToast((current) => (current?.id === next.id ? null : current)),
        options.duration ?? 3200,
      );
    },
    [clearTimer],
  );

  useEffect(() => clearTimer, [clearTimer]);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && typeof document !== 'undefined'
        ? createPortal(
            <div
              key={toast.id}
              className={cx(styles.toast, toast.tone === 'success' && styles.success, toast.tone === 'error' && styles.error)}
              role="status"
              aria-live="polite"
            >
              <span className={styles.icon} aria-hidden="true">
                {toast.tone === 'success' ? (
                  <CheckCircle2 size={17} strokeWidth={2.4} />
                ) : toast.tone === 'error' ? (
                  <TriangleAlert size={17} strokeWidth={2.4} />
                ) : (
                  <Info size={17} strokeWidth={2.4} />
                )}
              </span>
              <span>{toast.message}</span>
            </div>,
            document.body,
          )
        : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast должен использоваться внутри ToastProvider');
  return context;
}
