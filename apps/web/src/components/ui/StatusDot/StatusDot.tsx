import type { HTMLAttributes, JSX } from 'react';

import clsx from 'clsx';

import type { schemas } from '@clinic/shared';

type AppointmentStatus = schemas.AppointmentStatus;

interface StatusDotProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'className'> {
  readonly status: AppointmentStatus;
  readonly label: string;
  readonly showLabel?: boolean;
  /** A 1.5px ring in the tint ground, for a dot on a tinted block (reads `--tint-bg`). */
  readonly ring?: boolean;
}

const STATUS_BG: Record<AppointmentStatus, string> = {
  SCHEDULED: 'bg-pc-status-scheduled',
  CONFIRMED: 'bg-pc-status-confirmed',
  COMPLETED: 'bg-pc-status-completed',
  CANCELLED: 'bg-pc-status-cancelled',
  NO_SHOW: 'bg-pc-status-no-show',
};

export function StatusDot({
  status,
  label,
  showLabel = false,
  ring = false,
  ...rest
}: StatusDotProps): JSX.Element {
  const dotClasses = clsx(
    'inline-block h-[8px] w-[8px] shrink-0 rounded-full',
    STATUS_BG[status],
    ring ? 'shadow-[0_0_0_1.5px_var(--tint-bg)]' : null,
  );

  if (!showLabel) {
    return (
      <span {...rest} role="img" aria-label={label} data-status={status} className={dotClasses} />
    );
  }

  return (
    <span className="inline-flex items-center gap-[6px] font-pc text-[12.5px] text-pc-nav">
      <span {...rest} aria-hidden="true" data-status={status} className={dotClasses} />
      {label}
    </span>
  );
}
