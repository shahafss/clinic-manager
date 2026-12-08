'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type JSX,
} from 'react';
import { createPortal } from 'react-dom';

import { Toast } from './Toast';
import type { ToastItem, ToastVariant } from './Toast';

const AUTO_DISMISS_MS = 4_000;

interface ToastContextValue {
  addToast: (message: string, variant: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

interface ToastProviderProps {
  children: React.ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps): JSX.Element {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const counterRef = useRef(0);
  const baseId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 220);
  }, []);

  const addToast = useCallback(
    (message: string, variant: ToastVariant) => {
      counterRef.current += 1;
      const id = `${baseId}-${counterRef.current}`;
      setToasts((prev) => [...prev, { id, message, variant }]);
      setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
    },
    [baseId, dismiss],
  );

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {mounted &&
        createPortal(
          <div
            data-testid="toast-container"
            className="pc-ui pointer-events-none fixed bottom-[16px] end-[16px] start-[16px] z-[9999] flex flex-col gap-[8px] sm:bottom-[24px] sm:end-[24px] sm:start-auto"
            aria-live="polite"
            aria-atomic="false"
          >
            {toasts.map((t) => (
              <Toast key={t.id} item={t} onDismiss={dismiss} />
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}
