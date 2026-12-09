'use client';

import type { JSX } from 'react';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { StatusDot } from '@/components/ui/StatusDot/StatusDot';
import { tintStyle } from '@/lib/tintStyle';
import { appointmentBlockTier } from '@clinic/utils/calendar';
import type { CalendarItem } from '@clinic/utils/calendar';
import { formatTimeRange } from '@clinic/utils/date';
import { treatmentTint } from '@clinic/utils/treatment-type';

export interface CalendarEventBlockProps {
  item: CalendarItem;
  locale: string;
}

// Width give-way (T031, data-model 2.3): the block root is an inline-size container, so these
// rules follow the block's own width. The patient name never hides; the treatment name gives
// way first, then the time range. In `compact` the time is not a threshold: name, treatment and
// time sit in a one-line wrapping row, and the time shows exactly when it fits beside the name
// (otherwise it wraps onto the clipped second line). The other thresholds depend on the width of
// the times, which is larger with English 12-hour times, so they have a left-to-right and a
// right-to-left value (the page direction follows the language).
const HIDE_TREATMENT_SHORT = '[@container_(max-width:147px)]:hidden';
const HIDE_TREATMENT_COMPACT =
  'ltr:[@container_(max-width:271px)]:hidden rtl:[@container_(max-width:229px)]:hidden';
const HIDE_TREATMENT_FULL =
  'ltr:[@container_(max-width:209px)]:hidden rtl:[@container_(max-width:167px)]:hidden';
const HIDE_TIME_FULL =
  'ltr:[@container_(max-width:153px)]:hidden rtl:[@container_(max-width:95px)]:hidden';

export function CalendarEventBlock({ item, locale }: CalendarEventBlockProps): JSX.Element {
  const t = useTranslations('calendar');
  const tStatus = useTranslations('appointments.status');

  const tier = appointmentBlockTier(item.durationMin);
  const timeRange = formatTimeRange(item.start, item.end, locale);
  const statusLabel = tStatus(item.status);
  const label = t('blockLabel', {
    patient: item.patientName,
    treatment: item.treatmentName || '—',
    time: timeRange,
    status: statusLabel,
  });

  const dot = (
    <span
      className={clsx(
        'ms-auto flex shrink-0 items-center',
        tier === 'compact' ? 'ps-[2px]' : 'ps-[6px]',
      )}
    >
      <StatusDot
        status={item.status}
        label={t('statusDotLabel', { status: statusLabel })}
        ring={!item.isCancelled}
        data-cy="calendar-event-status-dot"
      />
    </span>
  );

  const nameClasses = clsx(
    'min-w-0 truncate font-semibold max-[640px]:text-[13px]',
    tier === 'short' ? 'text-[12.5px]' : 'text-[13.5px]',
    item.isCancelled ? 'line-through' : null,
  );

  return (
    <div
      title={label}
      data-cy="calendar-event-block"
      data-status={item.status}
      data-appointment-id={item.id}
      style={tintStyle(treatmentTint(item.colorHex))}
      className={clsx(
        'box-border h-full overflow-hidden rounded-[7px] text-start font-pc [container-type:inline-size]',
        'hover:shadow-pc-chip active:brightness-95',
        '[.fc-event-selected_&]:shadow-[0_0_0_2px_currentColor]',
        item.isCancelled ? 'bg-pc-fill text-pc-quiet' : 'bg-[var(--tint-bg)] text-[var(--tint-fg)]',
      )}
    >
      <span className="sr-only">{label}</span>
      <div
        aria-hidden="true"
        className={clsx(
          'flex h-full min-w-0 ps-[9px] pe-[9px] leading-[1.3] max-[640px]:ps-[7px] max-[640px]:pe-[6px]',
          tier === 'full'
            ? 'flex-col justify-center py-[5px]'
            : clsx('flex-row items-center py-0', tier === 'compact' ? 'gap-[2px]' : 'gap-[8px]'),
        )}
      >
        {tier === 'full' ? (
          <>
            <span className={nameClasses}>
              <bdi>{item.patientName}</bdi>
            </span>
            <span className="flex min-w-0 items-center text-[12.5px]">
              {item.treatmentName ? (
                <span className={clsx('min-w-0 truncate', HIDE_TREATMENT_FULL)}>
                  <bdi>{item.treatmentName}</bdi>
                  {' · '}
                </span>
              ) : null}
              <bdi
                dir="ltr"
                className={clsx('shrink-0 whitespace-nowrap tabular-nums', HIDE_TIME_FULL)}
              >
                {timeRange}
              </bdi>
              {dot}
            </span>
          </>
        ) : tier === 'compact' ? (
          <>
            {/* One line high and clipped: whatever does not fit beside the name wraps out of sight. */}
            <div className="flex h-[17px] min-w-0 flex-1 flex-wrap content-start gap-x-[8px] overflow-hidden leading-[17px]">
              <span className={clsx(nameClasses, 'max-w-full')}>
                <bdi>{item.patientName}</bdi>
              </span>
              {item.treatmentName ? (
                <span className={clsx('max-w-full truncate text-[12.5px]', HIDE_TREATMENT_COMPACT)}>
                  <bdi>{item.treatmentName}</bdi>
                </span>
              ) : null}
              <bdi
                dir="ltr"
                className="ms-auto shrink-0 whitespace-nowrap text-[12.5px] tabular-nums"
              >
                {timeRange}
              </bdi>
            </div>
            {dot}
          </>
        ) : (
          <>
            <span className={clsx(nameClasses, 'shrink')}>
              <bdi>{item.patientName}</bdi>
            </span>
            {item.treatmentName ? (
              <span
                className={clsx('min-w-0 shrink-[3] truncate text-[12px]', HIDE_TREATMENT_SHORT)}
              >
                <bdi>{item.treatmentName}</bdi>
              </span>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
