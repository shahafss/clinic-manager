'use client';

import type { EventContentArg } from '@fullcalendar/core';
import { useMessages, useTranslations } from 'next-intl';

import type { schemas } from '@clinic/shared';

/** Solid badge background keyed by appointment status. */
const STATUS_BG: Record<schemas.AppointmentStatus, string> = {
  SCHEDULED: '#6B7280',
  CONFIRMED: '#3B82F6',
  COMPLETED: '#16A34A',
  CANCELLED: '#DC2626',
  NO_SHOW: '#D97706',
};

/** Normalises a treatment type DB name to its preset i18n key. */
function toPresetKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
    .replace(/[^a-z0-9_]/g, '');
}

export interface CalendarEventBlockProps {
  eventContent: EventContentArg;
}

export function CalendarEventBlock({ eventContent }: CalendarEventBlockProps) {
  const { event } = eventContent;
  const tStatus = useTranslations('appointments.status');
  const tCal = useTranslations('calendar');
  const messages = useMessages();
  // Preset map: keys are normalised treatment names, values are localised strings.
  const presets = messages.treatmentTypes.presets as Record<string, string>;

  const colorHex = event.extendedProps['colorHex'] as string | undefined;
  const status = event.extendedProps['status'] as schemas.AppointmentStatus | undefined;
  // patientName joined server-side; event.title holds the treatment type DB name.
  const patientName = event.extendedProps['patientName'] as string | undefined;
  const rawTreatmentName = event.title;
  const treatmentName = presets[toPresetKey(rawTreatmentName)] ?? rawTreatmentName;

  return (
    <div
      className="[container-type:inline-size] box-border flex flex-col gap-1 p-2 rounded-sm h-full overflow-hidden cursor-pointer"
      style={{ backgroundColor: colorHex }}
      data-cy="calendar-event-block"
    >
      {/* Text group: takes available space and clips name-first so the status
          indicator below it can never overlap the text. */}
      <div className="flex-[0_1_auto] min-w-0 min-h-0 overflow-hidden">
        <span className="[display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical] overflow-hidden text-base font-semibold leading-snug text-white text-start [overflow-wrap:anywhere]">
          {patientName ?? '—'}
        </span>
        {treatmentName && (
          <span className="block truncate text-sm leading-[1.2] text-white opacity-85 text-start">
            {treatmentName}
          </span>
        )}
      </div>
      {status && (
        <div className="flex-none flex items-center min-w-0">
          {/* Wide columns: textual status pill. */}
          <span
            className="cal-event-badge min-w-0 max-w-full px-[6px] py-px rounded-pill text-[0.65rem] font-semibold leading-[1.5] text-white whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ backgroundColor: STATUS_BG[status] }}
            data-cy="calendar-event-status"
          >
            {tStatus(status)}
          </span>
          {/* Narrow columns (container query): a colored dot keeps the name's line
              free while staying screen-reader accessible via aria-label. */}
          <span
            className="cal-event-badge-dot w-2 h-2 rounded-pill flex-shrink-0"
            style={{ backgroundColor: STATUS_BG[status] }}
            role="img"
            aria-label={tCal('statusDotLabel', { status: tStatus(status) })}
            data-cy="calendar-event-status-dot"
          />
        </div>
      )}
    </div>
  );
}
