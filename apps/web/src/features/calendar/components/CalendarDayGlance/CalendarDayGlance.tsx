'use client';

import type { JSX } from 'react';

import { useTranslations } from 'next-intl';

import {
  groupEventsByDay,
  countActiveVisits,
  formatCalendarWeekday,
  formatCalendarMonthDay,
} from '@clinic/utils/calendar';
import type { CalendarItem } from '@clinic/utils/calendar';

import { AppointmentListRow } from '../AppointmentListRow/AppointmentListRow';

export interface CalendarDayGlanceProps {
  items: CalendarItem[];
  rangeStart: Date;
  rangeEnd: Date;
  locale: string;
  onEventClick: (id: string) => void;
}

/**
 * Day-view summary panel ("Day at a glance"). Pure presentation over the already-fetched
 * items: visit count, the weekday and date, and the day's appointments as compact rows,
 * grouped and sorted by `groupEventsByDay`.
 */
export function CalendarDayGlance({
  items,
  rangeStart,
  rangeEnd,
  locale,
  onEventClick,
}: CalendarDayGlanceProps): JSX.Element {
  const t = useTranslations('calendar');

  const dayItems = groupEventsByDay(items, rangeStart, rangeEnd)[0]?.events ?? [];
  const count = countActiveVisits(dayItems);
  const weekday = formatCalendarWeekday(rangeStart, locale);
  const monthDay = formatCalendarMonthDay(rangeStart, locale);

  return (
    <aside
      className="flex w-[288px] flex-none flex-col overflow-y-auto border-0 border-s border-solid border-pc-hair bg-white px-[16px] py-[20px]"
      data-cy="calendar-day-glance"
    >
      <h2 className="m-0 text-[13px] font-semibold text-pc-quiet">{t('dayAtAGlance')}</h2>
      <p
        className="m-0 mt-[4px] text-[22px] font-semibold text-pc-plum"
        data-cy="calendar-day-glance-count"
      >
        {t.rich('agendaVisits', {
          count,
          num: (chunks) => <span className="tabular-nums">{chunks}</span>,
        })}
      </p>
      <p className="m-0 mb-[16px] text-[13px] text-pc-quiet">
        {weekday} · {monthDay}
      </p>

      {dayItems.length === 0 ? (
        <p className="m-0 text-[13px] text-pc-quiet">{t('agendaNoEvents')}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-[8px] p-0">
          {dayItems.map((item) => (
            <li key={item.id}>
              <AppointmentListRow
                item={item}
                locale={locale}
                density="compact"
                onOpen={onEventClick}
                data-cy="calendar-day-glance-event"
              />
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
