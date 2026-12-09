'use client';

import type { JSX } from 'react';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import {
  groupEventsByDay,
  isSameCalendarDay,
  formatAgendaDayHeading,
  todayDate,
} from '@clinic/utils/calendar';
import type { CalendarItem } from '@clinic/utils/calendar';

import { AppointmentListRow } from '../AppointmentListRow/AppointmentListRow';

export interface CalendarAgendaViewProps {
  items: CalendarItem[];
  rangeStart: Date;
  rangeEnd: Date;
  locale: string;
  onEventClick: (id: string) => void;
}

/** The phone List: the week's days, each with a heading and its appointments as rows. */
export function CalendarAgendaView({
  items,
  rangeStart,
  rangeEnd,
  locale,
  onEventClick,
}: CalendarAgendaViewProps): JSX.Element {
  const t = useTranslations('calendar');
  const today = todayDate();

  const groups = groupEventsByDay(items, rangeStart, rangeEnd);

  return (
    // The bottom padding keeps the last row clear of the floating new-appointment button.
    <div className="h-full overflow-y-auto bg-white pb-[88px]" data-cy="calendar-agenda">
      {groups.map((group) => {
        const isToday = isSameCalendarDay(group.day, today);

        return (
          <div key={group.day.toISOString()} data-cy="calendar-agenda-day">
            <div
              className={clsx(
                'flex items-center gap-[8px] px-[16px] pb-[6px] pt-[14px] text-[14px] font-semibold',
                isToday ? 'text-pc-teal-ink' : 'text-pc-plum',
              )}
            >
              <span>{formatAgendaDayHeading(group.day, locale)}</span>
              {isToday ? (
                <span className="inline-flex h-[20px] w-[20px] items-center justify-center rounded-full bg-pc-teal text-[12px] font-medium leading-none text-white">
                  {group.day.getDate()}
                </span>
              ) : null}
            </div>

            {group.events.length === 0 ? (
              <p className="m-0 px-[16px] pb-[8px] text-[13px] text-pc-quiet">
                {t('agendaNoEvents')}
              </p>
            ) : (
              <ul className="m-0 list-none p-0">
                {group.events.map((item) => (
                  <li key={item.id} className="mx-[12px] mb-[8px]">
                    <AppointmentListRow
                      item={item}
                      locale={locale}
                      onOpen={onEventClick}
                      data-cy="calendar-agenda-event"
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
