'use client';

import type { EventInput } from '@fullcalendar/core';
import { useTranslations } from 'next-intl';

import {
  groupEventsByDay,
  isSameCalendarDay,
  formatAgendaDayHeading,
  formatAgendaTimeRange,
  todayDate,
  eventInputValueToDate,
} from '@clinic/utils/calendar';
import type { schemas } from '@clinic/shared';

import { STATUS_TOKEN } from '../../statusToken';
import { solidTreatmentColor } from '@clinic/utils/calendar';

export interface CalendarAgendaViewProps {
  events: EventInput[];
  rangeStart: Date;
  rangeEnd: Date;
  locale: string;
  onEventClick: (id: string) => void;
}

export function CalendarAgendaView({
  events,
  rangeStart,
  rangeEnd,
  locale,
  onEventClick,
}: CalendarAgendaViewProps) {
  const t = useTranslations('calendar');
  const tStatus = useTranslations('appointments.status');
  const today = todayDate();

  const groups = groupEventsByDay(events, rangeStart, rangeEnd);

  return (
    <div
      className="flex flex-col gap-0 overflow-y-auto h-full bg-surface"
      data-cy="calendar-agenda"
    >
      {groups.map((group) => {
        const isToday = isSameCalendarDay(group.day, today);
        const headingText = formatAgendaDayHeading(group.day, locale);

        return (
          <div key={group.day.toISOString()} data-cy="calendar-agenda-day">
            {/* Day header */}
            <div
              className={
                'flex items-center gap-3 px-5 py-3 border-b border-line sticky top-0 bg-surface z-10' +
                (isToday ? ' border-b-2 border-b-terra' : '')
              }
            >
              <span
                className={
                  'text-sm font-bold tracking-tight' + (isToday ? ' text-terra-700' : ' text-ink-2')
                }
              >
                {headingText}
              </span>
              {isToday && (
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-pill bg-terra text-white text-2xs font-bold leading-none">
                  {group.day.getDate()}
                </span>
              )}
            </div>

            {/* Event cards */}
            {group.events.length === 0 ? (
              <p className="px-5 py-4 text-sm text-ink-3 italic">{t('agendaNoEvents')}</p>
            ) : (
              <ul className="flex flex-col gap-2 px-4 py-3">
                {group.events.map((event) => {
                  const id = String(event.id ?? '');
                  const ep = (event.extendedProps ?? {}) as Record<string, unknown>;
                  const colorHex = ep['colorHex'] as string | undefined;
                  const status = ep['status'] as schemas.AppointmentStatus | undefined;
                  const patientName = ep['patientName'] as string | undefined;
                  const treatmentName = typeof event.title === 'string' ? event.title : '';

                  const startDate = eventInputValueToDate(event.start);
                  const endDate = eventInputValueToDate(event.end);

                  const timeRange =
                    startDate && endDate ? formatAgendaTimeRange(startDate, endDate, locale) : '';

                  const solidColor = colorHex ? solidTreatmentColor(colorHex) : undefined;
                  const statusColor = status ? STATUS_TOKEN[status] : undefined;
                  const isCancelled = status === 'CANCELLED';

                  return (
                    <li key={id}>
                      <button
                        type="button"
                        className={
                          'w-full text-start flex flex-row rounded-md border border-line bg-surface shadow-sm overflow-hidden transition-shadow duration-fast hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terra' +
                          (isCancelled ? ' opacity-[.62]' : '')
                        }
                        onClick={() => id && onEventClick(id)}
                        data-cy="calendar-agenda-event"
                      >
                        {/* Accent stripe */}
                        <span
                          className="flex-none w-1 self-stretch"
                          style={{ backgroundColor: solidColor }}
                          aria-hidden="true"
                        />

                        {/* Content */}
                        <div className="flex flex-col gap-0.5 px-3 py-2.5 min-w-0 flex-1">
                          {/* Patient name */}
                          <span
                            className={
                              'text-sm font-bold text-start truncate' +
                              (isCancelled ? ' line-through text-ink-3' : ' text-ink')
                            }
                          >
                            {patientName ?? '—'}
                          </span>

                          {/* Treatment name */}
                          {treatmentName && (
                            <span className="text-xs font-semibold text-ink-2 truncate text-start">
                              {treatmentName}
                            </span>
                          )}

                          {/* Time + status row */}
                          <div className="flex items-center gap-2 mt-1">
                            {timeRange && (
                              <span className="text-2xs font-semibold text-ink-3 tabular-nums">
                                {timeRange}
                              </span>
                            )}
                            {status && (
                              <span
                                className="text-2xs font-semibold text-white rounded-pill px-[5px] py-px whitespace-nowrap"
                                style={{ backgroundColor: statusColor }}
                              >
                                {tStatus(status)}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
