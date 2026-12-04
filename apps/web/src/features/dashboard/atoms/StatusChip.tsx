'use client';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { schemas } from '@clinic/shared';

import { appointmentStatusToChip } from '@clinic/utils/dashboard';

import type { JSX } from 'react';

const TONE_CLS: Record<string, string> = {
  neutral: 'text-ink-3 bg-surface-3',
  confirmed: 'text-sage bg-sage-soft',
  done: 'text-mist bg-mist-soft',
  alert: 'text-terra bg-terra-soft',
};

interface StatusChipProps {
  status: schemas.AppointmentStatus;
}

export function StatusChip({ status }: StatusChipProps): JSX.Element {
  const t = useTranslations('dashboard');
  const { tone, labelKey } = appointmentStatusToChip(status);

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-[6px] text-[11.5px] font-semibold py-[3px] px-[10px] rounded-pill whitespace-nowrap',
        TONE_CLS[tone] ?? TONE_CLS['neutral'],
      )}
    >
      <span className="w-[6px] h-[6px] rounded-full bg-current flex-shrink-0" aria-hidden="true" />
      {t(labelKey)}
    </span>
  );
}
