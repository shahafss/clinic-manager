'use client';

import type { JSX } from 'react';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import {
  countActiveVisits,
  formatAgendaDayHeading,
  isSameCalendarDay,
  todayDate,
} from '@clinic/utils/calendar';
import type { CalendarItem } from '@clinic/utils/calendar';

import { AppointmentListRow } from '../AppointmentListRow/AppointmentListRow';

export interface CalendarMonthDayListProps {
  day: Date;
  items: readonly CalendarItem[];
  locale: string;
  onEventClick: (id: string) => void;
}

/** The phone Month's selected day: its heading, the visit count and its appointments as rows. */
export function CalendarMonthDayList({
  day,
  items,
  locale,
  onEventClick,
}: CalendarMonthDayListProps): JSX.Element {
  const t = useTranslations('calendar');
  const isToday = isSameCalendarDay(day, todayDate());
  const count = countActiveVisits(items);

  return (
    // The bottom padding keeps the last row clear of the floating new-appointment button.
    <div
      className="min-h-0 flex-1 overflow-y-auto border-0 border-t border-solid border-pc-hair bg-white pb-[88px]"
      data-cy="calendar-month-day-list"
    >
      <div
        className={clsx(
          'flex items-center gap-[8px] px-[16px] pb-[6px] pt-[14px] text-[14px] font-semibold',
          isToday ? 'text-pc-teal-ink' : 'text-pc-plum',
        )}
      >
        <span>{formatAgendaDayHeading(day, locale)}</span>
        {isToday ? (
          <span className="inline-flex h-[20px] w-[20px] items-center justify-center rounded-full bg-pc-teal text-[12px] font-medium leading-none text-white">
            {day.getDate()}
          </span>
        ) : null}
        <span className="ms-auto text-[13px] font-normal text-pc-quiet">
          {t.rich('agendaVisits', {
            count,
            num: (chunks) => <span className="tabular-nums">{chunks}</span>,
          })}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="m-0 px-[16px] pb-[8px] text-[13px] text-pc-quiet">{t('agendaNoEvents')}</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {items.map((item) => (
            <li key={item.id} className="mx-[12px] mb-[8px]">
              <AppointmentListRow
                item={item}
                locale={locale}
                onOpen={onEventClick}
                data-cy="calendar-month-day-event"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
