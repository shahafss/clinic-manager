'use client';

import type { EventInput } from '@fullcalendar/core';
import { useTranslations } from 'next-intl';

import type { schemas } from '@clinic/shared';
import {
  groupEventsByDay,
  countActiveVisits,
  durationMinutes,
  eventInputValueToDate,
  formatClock,
  formatCalendarWeekday,
  formatCalendarMonthDay,
  solidTreatmentColor,
} from '@clinic/utils/calendar';

import { STATUS_TOKEN } from '../../statusToken';

export interface CalendarDayGlanceProps {
  events: EventInput[];
  rangeStart: Date;
  rangeEnd: Date;
  locale: string;
  onEventClick: (id: string) => void;
}

/**
 * Desktop Day-view summary rail ("Day at a glance"). Pure presentation over the
 * already-fetched `events` — no data fetching, no FullCalendar coupling. Mirrors
 * the prototype's right-hand rail: visit count, day label, and a compact list of
 * the day's appointments grouped/sorted by `groupEventsByDay`.
 */
export function CalendarDayGlance({
  events,
  rangeStart,
  rangeEnd,
  locale,
  onEventClick,
}: CalendarDayGlanceProps) {
  const t = useTranslations('calendar');
  const tStatus = useTranslations('appointments.status');

  const dayEvents = groupEventsByDay(events, rangeStart, rangeEnd)[0]?.events ?? [];
  const count = countActiveVisits(dayEvents);
  const weekday = formatCalendarWeekday(rangeStart, locale);
  const monthDay = formatCalendarMonthDay(rangeStart, locale);

  return (
    <aside
      className="cal-day-glance cm-scroll flex-none flex flex-col border-s border-line bg-surface-2 py-6 px-5 overflow-y-auto"
      data-cy="calendar-day-glance"
    >
      <span className="cm-kicker">{t('dayAtAGlance')}</span>
      <p className="font-display text-2xl font-bold text-ink tracking-tight mt-1">
        <span className="cm-num">{count}</span> {t('agendaVisits')}
      </p>
      <p className="text-sm font-semibold text-ink-3 mb-6">
        {weekday} · {monthDay}
      </p>

      {dayEvents.length === 0 ? (
        <p className="text-sm font-semibold text-ink-3 italic">{t('agendaNoEvents')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {dayEvents.map((event) => {
            const id = String(event.id ?? '');
            const ep = (event.extendedProps ?? {}) as Record<string, unknown>;
            const colorHex = ep['colorHex'] as string | undefined;
            const status = ep['status'] as schemas.AppointmentStatus | undefined;
            const patientName = ep['patientName'] as string | undefined;
            const treatmentName = typeof event.title === 'string' ? event.title : '';

            const startDate = eventInputValueToDate(event.start);
            const time = startDate ? formatClock(startDate, locale) : '';
            const dur = durationMinutes(event.start, event.end);

            const solidColor = colorHex ? solidTreatmentColor(colorHex) : undefined;
            const statusColor = status ? STATUS_TOKEN[status] : undefined;
            const isCancelled = status === 'CANCELLED';

            return (
              <li key={id}>
                <button
                  type="button"
                  className={
                    'cal-card cm-lift w-full flex items-center gap-3 px-3 py-2 bg-surface border border-line rounded-md text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terra' +
                    (isCancelled ? ' opacity-60' : '')
                  }
                  onClick={() => id && onEventClick(id)}
                  data-cy="calendar-day-glance-event"
                >
                  {/* Time + duration */}
                  <span className="cm-num flex-none w-10 text-end">
                    <span className="block text-sm font-bold text-ink">{time}</span>
                    <span className="block text-2xs text-ink-3">{dur}m</span>
                  </span>

                  {/* Accent stripe */}
                  <span
                    className="flex-none w-1 self-stretch rounded-pill"
                    style={{ backgroundColor: solidColor }}
                    aria-hidden="true"
                  />

                  {/* Patient + treatment */}
                  <span className="min-w-0 flex-1">
                    <span
                      className={
                        'block truncate text-sm font-bold' +
                        (isCancelled ? ' line-through text-ink-3' : ' text-ink')
                      }
                    >
                      {patientName ?? '—'}
                    </span>
                    {treatmentName && (
                      <span className="block truncate text-xs font-semibold text-ink-2">
                        {treatmentName}
                      </span>
                    )}
                  </span>

                  {/* Status dot */}
                  {status && (
                    <span
                      className="flex-none w-2 h-2 rounded-pill"
                      style={{ backgroundColor: statusColor }}
                      role="img"
                      aria-label={t('statusDotLabel', { status: tStatus(status) })}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
