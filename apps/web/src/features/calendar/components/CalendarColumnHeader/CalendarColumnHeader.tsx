'use client';

import clsx from 'clsx';

import { formatCalendarWeekdayShort, formatCalendarDayNumber } from '@clinic/utils/calendar';

export interface CalendarColumnHeaderProps {
  date: Date;
  isToday: boolean;
  locale: string;
}

/**
 * Week/3-day column header: short weekday over a large day number, matching the
 * prototype. Today's number is shown inside a filled terra circle. Rendered via
 * FullCalendar's `dayHeaderContent` hook (so it replaces FC's "SUN 6/7" cushion).
 */
export function CalendarColumnHeader({ date, isToday, locale }: CalendarColumnHeaderProps) {
  return (
    <div className="flex flex-col items-center gap-1 py-2">
      <span
        className={clsx(
          'text-2xs font-bold uppercase tracking-wide',
          isToday ? 'text-terra-700' : 'text-ink-3',
        )}
      >
        {formatCalendarWeekdayShort(date, locale)}
      </span>
      <span
        className={clsx(
          'font-display text-lg font-bold leading-none tracking-tight',
          isToday
            ? 'inline-flex items-center justify-center w-8 h-8 rounded-pill bg-terra text-white'
            : 'text-ink',
        )}
      >
        {formatCalendarDayNumber(date, locale)}
      </span>
    </div>
  );
}
