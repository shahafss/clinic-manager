'use client';
import clsx from 'clsx';
import styles from './Toast.module.css';

import type { JSX } from 'react';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  exiting?: boolean;
}

interface ToastProps {
  item: ToastItem;
  onDismiss: (id: string) => void;
}

const ICON_PATHS: Record<ToastVariant, string> = {
  success: 'M20 6L9 17l-5-5',
  error: 'M6 6l12 12M18 6L6 18',
  info: 'M12 8v4M12 16h.01',
};

export function Toast({ item, onDismiss }: ToastProps): JSX.Element {
  const d = ICON_PATHS[item.variant];

  return (
    <div
      role="status"
      aria-live="polite"
      className={clsx(styles.toast, styles[item.variant], item.exiting && styles.exiting)}
    >
      <svg
        className={clsx(styles.icon, styles[item.variant])}
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d={d} />
      </svg>

      <span className={styles.message}>{item.message}</span>

      <button
        type="button"
        className={styles.dismiss}
        aria-label="Dismiss notification"
        onClick={() => onDismiss(item.id)}
      >
        ×
      </button>
    </div>
  );
}
