'use client';

import type { JSX } from 'react';

import clsx from 'clsx';

import { formatCalendarWeekdayShort, formatCalendarDayNumber } from '@clinic/utils/calendar';

export interface CalendarColumnHeaderProps {
  date: Date;
  isToday: boolean;
  locale: string;
}

/**
 * Week/3-day column header: short weekday over a large day number. Today is marked by
 * FullCalendar's header cell ground (vendor stylesheet) and the `pc-teal-ink` text here.
 * Rendered via FullCalendar's `dayHeaderContent` hook.
 */
export function CalendarColumnHeader({
  date,
  isToday,
  locale,
}: CalendarColumnHeaderProps): JSX.Element {
  return (
    <div className="px-[12px] pb-[9px] pt-[10px] text-start max-[640px]:px-[8px] max-[640px]:pb-[7px] max-[640px]:pt-[8px]">
      <span
        className={clsx(
          'block text-[13px] font-normal',
          isToday ? 'text-pc-teal-ink' : 'text-pc-quiet',
        )}
      >
        {formatCalendarWeekdayShort(date, locale)}
      </span>
      <span
        className={clsx(
          'block text-[21px] font-semibold leading-[1.2] max-[640px]:text-[18px]',
          isToday ? 'text-pc-teal-ink' : 'text-pc-plum',
        )}
      >
        {formatCalendarDayNumber(date, locale)}
      </span>
    </div>
  );
}
