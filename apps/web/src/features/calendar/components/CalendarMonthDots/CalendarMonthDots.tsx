'use client';

import type { JSX } from 'react';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { tintStyle } from '@/lib/tintStyle';
import {
  formatAgendaDayHeading,
  formatCalendarDayNumber,
  formatCalendarWeekdayNarrow,
  isInMonth,
  isSameCalendarDay,
  todayDate,
} from '@clinic/utils/calendar';
import type { CalendarItem } from '@clinic/utils/calendar';
import { toLocalDateValue } from '@clinic/utils/date';
import { treatmentTint } from '@clinic/utils/treatment-type';

export interface CalendarMonthDotsProps {
  days: readonly Date[];
  monthStart: Date;
  monthEnd: Date;
  /** The day's appointments in start-time order, keyed by `YYYY-MM-DD` (local day). */
  itemsByDay: ReadonlyMap<string, readonly CalendarItem[]>;
  selected: Date;
  onSelect: (day: Date) => void;
  locale: string;
}

const MAX_DOTS = 3;

/** The phone Month: a weekday-initials row and a grid of day buttons with up to three dots. */
export function CalendarMonthDots({
  days,
  monthStart,
  monthEnd,
  itemsByDay,
  selected,
  onSelect,
  locale,
}: CalendarMonthDotsProps): JSX.Element {
  const t = useTranslations('calendar');
  const today = todayDate();

  return (
    <div className="bg-white font-pc">
      <div
        aria-hidden="true"
        className="grid grid-cols-7 border-0 border-t border-solid border-pc-hair"
      >
        {days.slice(0, 7).map((day) => (
          <div key={day.toISOString()} className="py-[8px] text-center text-[12.5px] text-pc-quiet">
            {formatCalendarWeekdayNarrow(day, locale)}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7" data-cy="calendar-month-dots">
        {days.map((day) => {
          const dateValue = toLocalDateValue(day);
          const dayItems = itemsByDay.get(dateValue) ?? [];
          const isToday = isSameCalendarDay(day, today);
          const isSelected = isSameCalendarDay(day, selected);
          const inMonth = isInMonth(day, monthStart, monthEnd);

          return (
            <button
              key={dateValue}
              type="button"
              data-cy="calendar-month-day"
              data-date={dateValue}
              aria-pressed={isSelected}
              aria-label={t('monthDayLabel', {
                date: formatAgendaDayHeading(day, locale),
                count: dayItems.length,
              })}
              onClick={() => onSelect(day)}
              className="m-0 flex h-[54px] min-w-0 cursor-pointer flex-col items-center gap-[4px] border-0 border-t border-solid border-pc-hair bg-transparent p-0 pt-[6px] font-pc text-[14px] transition-colors duration-150 ease-pc hover:bg-pc-fill active:bg-pc-fill-2 motion-reduce:transition-none"
            >
              <span
                aria-hidden="true"
                className={clsx(
                  'grid h-[28px] w-[28px] place-items-center rounded-full font-medium tabular-nums',
                  isToday ? 'bg-pc-teal text-white' : inMonth ? 'text-pc-body' : 'text-pc-quiet',
                  isSelected ? 'shadow-[inset_0_0_0_1.5px_var(--pc-teal)]' : null,
                )}
              >
                {formatCalendarDayNumber(day, locale)}
              </span>
              <span aria-hidden="true" className="flex gap-[3px]">
                {dayItems.slice(0, MAX_DOTS).map((item) => (
                  <i
                    key={item.id}
                    style={tintStyle(treatmentTint(item.colorHex))}
                    className={clsx(
                      'block h-[6px] w-[6px] rounded-full bg-[var(--tint-fg)]',
                      item.isCancelled ? 'opacity-40' : null,
                    )}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
