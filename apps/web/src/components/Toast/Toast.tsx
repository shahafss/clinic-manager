'use client';

import { useTranslations } from 'next-intl';
import clsx from 'clsx';

import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import type { IconName } from '@/components/ui/Icon/iconPaths';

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

const ICON_NAMES: Record<ToastVariant, IconName> = {
  success: 'check',
  error: 'alert',
  info: 'info',
};

const TILE_CLASSES: Record<ToastVariant, string> = {
  success: 'bg-pc-ok-bg text-pc-ok',
  error: 'bg-pc-err-bg text-pc-err',
  info: 'bg-pc-info-bg text-pc-info',
};

export function Toast({ item, onDismiss }: ToastProps): JSX.Element {
  const t = useTranslations('toast');

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="toast"
      data-kind={item.variant}
      className={clsx(
        'pointer-events-auto flex w-full items-center gap-[10px] rounded-pc-lg bg-white px-[14px] py-[12px] font-pc text-[14px] leading-[1.4] text-pc-body shadow-pc-pop motion-reduce:animate-none sm:w-[340px]',
        item.exiting ? 'animate-pc-toast-out' : 'animate-pc-toast-in',
      )}
    >
      <span
        className={clsx(
          'grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[7px]',
          TILE_CLASSES[item.variant],
        )}
      >
        <Icon name={ICON_NAMES[item.variant]} size={16} />
      </span>

      <span className="min-w-0 flex-1 break-words">{item.message}</span>

      <Button
        variant="quiet"
        iconOnly
        aria-label={t('dismiss')}
        data-testid="toast-dismiss"
        onClick={() => onDismiss(item.id)}
      >
        <Icon name="x" size={16} />
      </Button>
    </div>
  );
}
