import type { HTMLAttributes, JSX } from 'react';

import clsx from 'clsx';

import { Icon } from '@/components/ui/Icon/Icon';
import type { IconName } from '@/components/ui/Icon/iconPaths';

type InlineMessageKind = 'error' | 'success' | 'info';

interface InlineMessageProps extends HTMLAttributes<HTMLDivElement> {
  readonly kind: InlineMessageKind;
}

const KIND_CLASSES: Record<InlineMessageKind, string> = {
  error: 'bg-pc-err-bg text-pc-err',
  success: 'bg-pc-ok-bg text-pc-ok',
  info: 'bg-pc-info-bg text-pc-info',
};

const KIND_ICONS: Record<InlineMessageKind, IconName> = {
  error: 'alert',
  success: 'check',
  info: 'info',
};

export function InlineMessage({
  kind,
  role = kind === 'error' ? 'alert' : 'status',
  className,
  children,
  ...rest
}: InlineMessageProps): JSX.Element {
  return (
    <div
      {...rest}
      role={role}
      className={clsx(
        'flex items-start gap-[10px] rounded-pc-md px-[12px] py-[10px] font-pc text-[14px] leading-[1.45]',
        KIND_CLASSES[kind],
        className,
      )}
    >
      <Icon name={KIND_ICONS[kind]} size={18} className="mt-[1px]" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
