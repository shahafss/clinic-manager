'use client';

import type { ButtonHTMLAttributes, JSX } from 'react';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { StatusDot } from '@/components/ui/StatusDot/StatusDot';
import { tintStyle } from '@/lib/tintStyle';
import { formatClock } from '@clinic/utils/calendar';
import type { CalendarItem } from '@clinic/utils/calendar';
import { formatTimeRange, isoToDate } from '@clinic/utils/date';
import { treatmentTint } from '@clinic/utils/treatment-type';

export interface AppointmentListRowProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'className' | 'onClick' | 'style' | 'title'
> {
  item: CalendarItem;
  locale: string;
  /** `compact` is the Day at a glance panel: tighter, and the status shown as a dot only. */
  density?: 'regular' | 'compact';
  onOpen: (id: string) => void;
}

/**
 * One appointment as a tinted row (mockup `.arow2`): start and end time stacked, patient
 * name, "treatment · N min" and the status. Used by the phone List, the phone Month's day
 * list and the Day at a glance panel.
 */
export function AppointmentListRow({
  item,
  locale,
  density = 'regular',
  onOpen,
  ...rest
}: AppointmentListRowProps): JSX.Element {
  const t = useTranslations('calendar');
  const tStatus = useTranslations('appointments.status');
  const tDetails = useTranslations('appointments.details');

  const compact = density === 'compact';
  const statusLabel = tStatus(item.status);
  const duration = tDetails('durationValue', { minutes: item.durationMin });
  const label = t('blockLabel', {
    patient: item.patientName,
    treatment: item.treatmentName || '—',
    time: formatTimeRange(item.start, item.end, locale),
    status: statusLabel,
  });

  return (
    <button
      {...rest}
      type="button"
      aria-label={label}
      data-appointment-id={item.id}
      data-status={item.status}
      style={tintStyle(treatmentTint(item.colorHex))}
      onClick={() => onOpen(item.id)}
      className={clsx(
        'm-0 flex w-full cursor-pointer items-center gap-[12px] rounded-[9px] border-0 text-start font-pc',
        'transition-colors duration-150 ease-pc motion-reduce:transition-none',
        'hover:brightness-[0.97] active:brightness-95',
        compact ? 'px-[10px] py-[8px]' : 'px-[12px] py-[10px]',
        item.isCancelled ? 'bg-pc-fill text-pc-quiet' : 'bg-[var(--tint-bg)] text-[var(--tint-fg)]',
      )}
    >
      <span
        aria-hidden="true"
        className="flex w-[54px] shrink-0 flex-col text-[13px] leading-[1.35] tabular-nums"
      >
        <bdi dir="ltr" className="rtl:text-end">
          {formatClock(isoToDate(item.start), locale)}
        </bdi>
        <bdi dir="ltr" className="rtl:text-end">
          {formatClock(isoToDate(item.end), locale)}
        </bdi>
      </span>
      <span aria-hidden="true" className="flex min-w-0 flex-1 flex-col">
        <span className={clsx('truncate font-semibold', item.isCancelled ? 'line-through' : null)}>
          <bdi>{item.patientName}</bdi>
        </span>
        <span className="truncate text-[13px]">
          {item.treatmentName ? (
            <>
              <bdi>{item.treatmentName}</bdi>
              {` · ${duration}`}
            </>
          ) : (
            duration
          )}
        </span>
      </span>
      <span aria-hidden="true" className="ms-auto flex shrink-0 items-center">
        <StatusDot
          status={item.status}
          label={statusLabel}
          showLabel={!compact}
          ring={!item.isCancelled}
        />
      </span>
    </button>
  );
}
