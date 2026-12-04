'use client';
import { type schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';

import type { JSX } from 'react';

const PILL_CLASSES: Record<schemas.AppointmentStatus, string> = {
  SCHEDULED: 'bg-mist-soft text-mist',
  CONFIRMED: 'bg-sage-soft text-sage',
  COMPLETED: 'bg-surface-2 text-ink-3',
  CANCELLED: 'bg-terra-soft text-terra',
  NO_SHOW: 'bg-gold-soft text-gold',
};

const DOT_CLASSES: Record<schemas.AppointmentStatus, string> = {
  SCHEDULED: 'bg-mist',
  CONFIRMED: 'bg-sage',
  COMPLETED: 'bg-ink-3',
  CANCELLED: 'bg-terra',
  NO_SHOW: 'bg-gold',
};

interface ApptStatusBadgeProps {
  status: schemas.AppointmentStatus;
}

export function ApptStatusBadge({ status }: ApptStatusBadgeProps): JSX.Element {
  const t = useTranslations('appointments.status');
  const pill = PILL_CLASSES[status] ?? 'bg-surface-2 text-ink-3';
  const dot = DOT_CLASSES[status] ?? 'bg-ink-3';

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold py-[3px] px-[9px] rounded-full whitespace-nowrap shrink-0 ${pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} aria-hidden="true" />
      {t(status)}
    </span>
  );
}
