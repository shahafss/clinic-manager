'use client';

import type { EventContentArg } from '@fullcalendar/core';
import { useLocale, useTranslations } from 'next-intl';

import type { schemas } from '@clinic/shared';
import {
  tintTreatmentColor,
  solidTreatmentColor,
  inkTreatmentColor,
  eventInputValueToDate,
  formatAgendaTimeRange,
} from '@clinic/utils/calendar';

import { STATUS_TOKEN } from '../../statusToken';

export interface CalendarEventBlockProps {
  eventContent: EventContentArg;
}

export function CalendarEventBlock({ eventContent }: CalendarEventBlockProps) {
  const { event } = eventContent;
  const tStatus = useTranslations('appointments.status');
  const tCal = useTranslations('calendar');
  const locale = useLocale();

  const colorHex = event.extendedProps['colorHex'] as string | undefined;
  const status = event.extendedProps['status'] as schemas.AppointmentStatus | undefined;
  const patientName = event.extendedProps['patientName'] as string | undefined;
  // event.title holds the treatment type name; room is not yet in extendedProps.
  const treatmentName = event.title;

  const isCancelled = status === 'CANCELLED';
  const tintFill = colorHex ? tintTreatmentColor(colorHex) : undefined;
  const tintBorder = colorHex ? tintTreatmentColor(colorHex, 38) : undefined;
  const solidColor = colorHex ? solidTreatmentColor(colorHex) : undefined;
  const subtitleColor = colorHex ? inkTreatmentColor(colorHex) : undefined;
  const statusColor = status ? STATUS_TOKEN[status] : undefined;

  const startDate = eventInputValueToDate(event.start);
  const endDate = eventInputValueToDate(event.end);
  const timeRange = startDate && endDate ? formatAgendaTimeRange(startDate, endDate, locale) : '';

  return (
    <div
      className={
        'cal-event-block [container-type:size] box-border flex flex-row rounded-sm h-full overflow-hidden cursor-pointer transition-shadow duration-fast hover:shadow-md' +
        (isCancelled ? ' bg-surface-2 border border-line-2 opacity-60' : ' border')
      }
      style={isCancelled ? undefined : { backgroundColor: tintFill, borderColor: tintBorder }}
      data-cy="calendar-event-block"
    >
      {/* Accent stripe — thin, inset, rounded */}
      <span
        className="flex-none w-1 my-1 ms-1 rounded-pill"
        style={{ backgroundColor: isCancelled ? undefined : solidColor }}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="flex flex-col flex-1 min-w-0 gap-1 px-2 py-1">
        {/* Patient name */}
        <span
          className={
            'cal-event-name block truncate text-sm font-bold leading-snug text-start' +
            (isCancelled ? ' line-through text-ink-3' : ' text-ink')
          }
        >
          {patientName ?? '—'}
        </span>

        {/* Treatment subtitle — tinted toward ink from the treatment color
            (dynamic per-event color); hidden in tiny blocks via container-query */}
        {treatmentName && (
          <span
            className={
              'cal-event-subtitle block truncate text-xs font-semibold leading-snug text-start' +
              (isCancelled ? ' text-ink-3' : '')
            }
            style={isCancelled ? undefined : { color: subtitleColor }}
          >
            {treatmentName}
          </span>
        )}

        {/* Time range + status dot — hidden in small/tiny blocks via container-query */}
        {(timeRange || status) && (
          <div className="cal-event-time-row cm-num flex-none flex items-center gap-1 min-w-0 mt-auto text-2xs font-semibold text-ink-3">
            {timeRange && <span className="truncate">{timeRange}</span>}
            {status && (
              <span
                className="flex-none w-2 h-2 rounded-pill"
                style={{ backgroundColor: statusColor }}
                role="img"
                aria-label={tCal('statusDotLabel', { status: tStatus(status) })}
                data-cy="calendar-event-status-dot"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
