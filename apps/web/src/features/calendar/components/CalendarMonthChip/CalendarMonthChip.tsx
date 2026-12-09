'use client';

import type { JSX } from 'react';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { tintStyle } from '@/lib/tintStyle';
import type { CalendarItem } from '@clinic/utils/calendar';
import { formatTimeOfDay, formatTimeRange } from '@clinic/utils/date';
import { treatmentTint } from '@clinic/utils/treatment-type';

export interface CalendarMonthChipProps {
  item: CalendarItem;
  locale: string;
}

/**
 * One appointment in a Month day cell (mockup `.chip`): the patient name, truncating, and
 * the start time at the end. The name never gives way to the time: the time is hidden when
 * the chip is too narrow to hold both (English 12-hour times are wide).
 */
export function CalendarMonthChip({ item, locale }: CalendarMonthChipProps): JSX.Element {
  const t = useTranslations('calendar');
  const tStatus = useTranslations('appointments.status');

  const label = t('blockLabel', {
    patient: item.patientName,
    treatment: item.treatmentName || '—',
    time: formatTimeRange(item.start, item.end, locale),
    status: tStatus(item.status),
  });

  return (
    <div
      title={label}
      data-cy="calendar-month-chip"
      data-status={item.status}
      data-appointment-id={item.id}
      style={tintStyle(treatmentTint(item.colorHex))}
      className={clsx(
        'box-border flex w-full min-w-0 items-center gap-[6px] overflow-hidden rounded-[5px] px-[7px] py-[3px] text-start font-pc text-[12.5px] leading-[1.3] [container-type:inline-size]',
        'hover:shadow-pc-chip active:brightness-95',
        '[.fc-event-selected_&]:shadow-[0_0_0_2px_currentColor]',
        item.isCancelled ? 'bg-pc-fill text-pc-quiet' : 'bg-[var(--tint-bg)] text-[var(--tint-fg)]',
      )}
    >
      <span className="sr-only">{label}</span>
      <span
        aria-hidden="true"
        className={clsx(
          'min-w-[3ch] flex-1 truncate font-semibold',
          item.isCancelled ? 'line-through' : null,
        )}
      >
        <bdi>{item.patientName}</bdi>
      </span>
      <bdi
        dir="ltr"
        aria-hidden="true"
        className="shrink-0 whitespace-nowrap text-[12px] tabular-nums [@container_(max-width:96px)]:hidden"
      >
        {formatTimeOfDay(item.start, locale)}
      </bdi>
    </div>
  );
}
