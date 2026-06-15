'use client';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { ChevronLeftIcon } from '@/components/ui/icons/ChevronLeftIcon';
import { ChevronRightIcon } from '@/components/ui/icons/ChevronRightIcon';
import { PinIcon } from '@/components/ui/icons/PinIcon';
import { PlusIcon } from '@/components/ui/icons/PlusIcon';

export interface CalendarViewToolbarProps {
  title: string;
  subtitle: string;
  isToday: boolean;
  currentView: 'week' | 'day';
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
  onWeekView: () => void;
  onDayView: () => void;
  onNewAppointment?: () => void;
}

// Preflight is disabled project-wide, so native <button> elements keep the UA
// default (dark/outset) border. Every button below sets border-style explicitly
// (`border-solid`) or removes it (`border-0`) so only the intended --line shows.
const circleNavBtnCls =
  'inline-flex items-center justify-center w-10 h-10 rounded-pill border border-solid border-line bg-surface text-ink-2 cursor-pointer transition-colors duration-fast hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terra';

const toggleSegmentBase =
  'border-0 px-4 py-2 rounded-pill text-sm font-semibold transition-colors duration-fast cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terra';

export function CalendarViewToolbar({
  title,
  subtitle,
  isToday,
  currentView,
  onToday,
  onPrev,
  onNext,
  onWeekView,
  onDayView,
  onNewAppointment,
}: CalendarViewToolbarProps) {
  const t = useTranslations('calendar');

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-5 px-6 bg-surface border-b border-line">
      {/* Title block */}
      <div className="flex flex-col min-w-0 me-3" data-cy="calendar-toolbar-title">
        {title && (
          <span className="font-display text-xl font-bold text-ink tracking-tight truncate leading-tight">
            {title}
          </span>
        )}
        {subtitle && (
          <span className="text-xs font-semibold text-ink-3 leading-tight">{subtitle}</span>
        )}
      </div>

      {/* Nav + toggle cluster */}
      <div className="flex items-center gap-3 ms-auto">
        {/* Prev / Next */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            className={circleNavBtnCls}
            onClick={onPrev}
            aria-label={t('previous')}
            data-cy="calendar-nav-prev"
          >
            <ChevronLeftIcon size={16} className="rtl:rotate-180" />
          </button>
          <button
            type="button"
            className={circleNavBtnCls}
            onClick={onNext}
            aria-label={t('next')}
            data-cy="calendar-nav-next"
          >
            <ChevronRightIcon size={16} className="rtl:rotate-180" />
          </button>
        </div>

        {/* Today pill */}
        <button
          type="button"
          className={clsx(
            'inline-flex items-center gap-2 px-4 py-2 rounded-pill text-sm font-semibold border border-solid transition-colors duration-fast cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terra',
            isToday
              ? 'bg-terra-soft text-terra-700 border-terra-soft'
              : 'bg-surface text-ink-2 border-line hover:bg-surface-2',
          )}
          onClick={onToday}
          data-cy="calendar-today"
        >
          <PinIcon size={13} />
          {t('today')}
        </button>

        {/* Day / Week segmented toggle */}
        <div className="flex items-center rounded-pill bg-surface-3 border border-solid border-line p-1">
          <button
            type="button"
            className={clsx(
              toggleSegmentBase,
              currentView === 'day'
                ? 'bg-surface text-ink font-bold shadow-sm'
                : 'text-ink-3 hover:text-ink-2',
            )}
            onClick={onDayView}
            data-cy="calendar-view-day"
          >
            {t('dayView')}
          </button>
          <button
            type="button"
            className={clsx(
              toggleSegmentBase,
              currentView === 'week'
                ? 'bg-surface text-ink font-bold shadow-sm'
                : 'text-ink-3 hover:text-ink-2',
            )}
            onClick={onWeekView}
            data-cy="calendar-view-week"
          >
            {t('weekView')}
          </button>
        </div>

        {/* New appointment — circular terra button */}
        {onNewAppointment && (
          <button
            type="button"
            className="cal-add-btn-glow inline-flex items-center justify-center w-10 h-10 rounded-pill border-0 bg-terra text-white cursor-pointer transition-colors duration-fast hover:bg-terra-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terra"
            onClick={onNewAppointment}
            aria-label={t('newAppointment')}
            title={t('newAppointment')}
            data-cy="open-create-appointment"
          >
            <PlusIcon size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
