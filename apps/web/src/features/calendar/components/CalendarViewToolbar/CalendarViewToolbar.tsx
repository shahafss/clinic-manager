'use client';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

export interface CalendarViewToolbarProps {
  currentView: 'week' | 'day';
  viewLabel: string;
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
  onWeekView: () => void;
  onDayView: () => void;
  onNewAppointment?: () => void;
}

const navBtnCls =
  'py-1 px-3 border border-line rounded-sm bg-surface text-ink text-sm cursor-pointer transition-colors duration-fast hover:bg-surface-2';

export function CalendarViewToolbar({
  currentView,
  viewLabel,
  onToday,
  onPrev,
  onNext,
  onWeekView,
  onDayView,
  onNewAppointment,
}: CalendarViewToolbarProps) {
  const t = useTranslations('calendar');

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-3 px-4 bg-surface border-b border-line">
      <div className="flex gap-1">
        <button
          type="button"
          className={clsx(navBtnCls, 'font-semibold')}
          onClick={onToday}
          data-cy="calendar-today"
        >
          {t('today')}
        </button>
        <button type="button" className={navBtnCls} onClick={onPrev} data-cy="calendar-nav-prev">
          ‹
        </button>
        <button type="button" className={navBtnCls} onClick={onNext} data-cy="calendar-nav-next">
          ›
        </button>
      </div>
      <span className="text-base font-semibold text-ink text-center" data-cy="calendar-view-label">
        {viewLabel}
      </span>
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          <button
            type="button"
            className={clsx(navBtnCls, { 'bg-surface-2 font-semibold': currentView === 'week' })}
            onClick={onWeekView}
            data-cy="calendar-view-week"
          >
            {t('weekView')}
          </button>
          <button
            type="button"
            className={clsx(navBtnCls, { 'bg-surface-2 font-semibold': currentView === 'day' })}
            onClick={onDayView}
            data-cy="calendar-view-day"
          >
            {t('dayView')}
          </button>
        </div>
        {onNewAppointment && (
          <button
            type="button"
            className="inline-flex items-center justify-center min-w-8 h-8 px-2 border-none rounded-sm bg-terra text-white text-lg font-semibold leading-none cursor-pointer transition-colors duration-fast hover:bg-terra-700"
            onClick={onNewAppointment}
            aria-label={t('newAppointment')}
            title={t('newAppointment')}
            data-cy="open-create-appointment"
          >
            +
          </button>
        )}
      </div>
    </div>
  );
}
