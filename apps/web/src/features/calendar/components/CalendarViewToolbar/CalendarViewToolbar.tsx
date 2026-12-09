'use client';

import type { JSX } from 'react';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl';
import type { CalendarViewKind } from '@clinic/utils/calendar';

export interface CalendarViewToolbarProps {
  title: string;
  subtitle: string;
  isToday: boolean;
  viewKind: CalendarViewKind;
  views: readonly CalendarViewKind[];
  onViewChange: (kind: CalendarViewKind) => void;
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
  onNewAppointment?: () => void;
  /** Phone layout: two rows, no New appointment button (the floating button plays its role). */
  isMobile?: boolean;
}

const VIEW_LABEL_KEYS = {
  day: 'dayView',
  week: 'weekView',
  month: 'monthView',
  threeDay: 'threeDayView',
  list: 'agendaMode',
} as const satisfies Record<CalendarViewKind, string>;

// Each option keeps the hook of the control it replaces (contracts 5.1).
const VIEW_HOOKS = {
  day: { 'data-cy': 'calendar-view-day' },
  week: { 'data-cy': 'calendar-view-week' },
  month: { 'data-cy': 'calendar-view-month' },
  threeDay: { 'data-cy': 'calendar-weekmode-columns' },
  list: { 'data-cy': 'calendar-weekmode-agenda' },
} as const satisfies Record<CalendarViewKind, { 'data-cy': string }>;

export function CalendarViewToolbar({
  title,
  subtitle,
  isToday,
  viewKind,
  views,
  onViewChange,
  onToday,
  onPrev,
  onNext,
  onNewAppointment,
  isMobile = false,
}: CalendarViewToolbarProps): JSX.Element {
  const t = useTranslations('calendar');

  // Title block: the page's only h1. On tablet and computer, below about 1100px it takes the
  // whole first row.
  const titleBlock = (
    <div
      className={clsx('min-w-0 grow', !isMobile && 'max-[1099px]:basis-full')}
      data-cy="calendar-toolbar-title"
    >
      {title ? (
        <h1
          className={clsx(
            'm-0 truncate font-semibold leading-[1.25] text-pc-plum',
            isMobile ? 'text-[18px]' : 'text-[22px]',
          )}
        >
          {title}
        </h1>
      ) : null}
      {subtitle ? <p className="m-0 text-[13px] text-pc-quiet">{subtitle}</p> : null}
    </div>
  );

  const prevNext = (
    <div className="flex items-center gap-[2px]">
      <Button
        variant="quiet"
        iconOnly
        onClick={onPrev}
        aria-label={t('previous')}
        data-cy="calendar-nav-prev"
      >
        <Icon name="left" size={20} className="rtl:rotate-180" />
      </Button>
      <Button
        variant="quiet"
        iconOnly
        onClick={onNext}
        aria-label={t('next')}
        data-cy="calendar-nav-next"
      >
        <Icon name="right" size={20} className="rtl:rotate-180" />
      </Button>
    </div>
  );

  const todayButton = (
    <Button
      variant="secondary"
      onClick={onToday}
      data-in-range={isToday || undefined}
      data-cy="calendar-today"
      className={clsx(
        'data-[in-range=true]:bg-pc-teal-soft data-[in-range=true]:text-pc-teal-ink data-[in-range=true]:hover:bg-pc-teal-soft data-[in-range=true]:hover:brightness-95 data-[in-range=true]:active:bg-pc-teal-soft',
        // Looks small on a phone; the invisible edge keeps the touch target at 44px.
        isMobile &&
          "relative !h-[34px] !px-[12px] !text-[13.5px] before:absolute before:inset-x-0 before:-inset-y-[5px] before:content-['']",
      )}
    >
      {t('today')}
    </Button>
  );

  const viewSwitch = (
    <SegmentedControl
      label={t('viewSwitchLabel')}
      value={viewKind}
      onChange={onViewChange}
      fullWidth={isMobile}
      size={isMobile ? 'phone' : 'md'}
      options={views.map((kind) => ({
        value: kind,
        label: t(VIEW_LABEL_KEYS[kind]),
        ...VIEW_HOOKS[kind],
      }))}
    />
  );

  if (isMobile) {
    return (
      <div className="flex flex-col gap-[8px] px-[14px] py-[12px]">
        <div className="flex items-center gap-[8px]">
          {titleBlock}
          {todayButton}
          {prevNext}
        </div>
        {viewSwitch}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[10px] px-[18px] py-[14px]">
      {titleBlock}

      <div className="flex flex-wrap items-center gap-[12px]">
        {prevNext}
        {todayButton}
        {viewSwitch}

        {onNewAppointment ? (
          <Button onClick={onNewAppointment} data-cy="open-create-appointment">
            <Icon name="plus" size={18} />
            {t('newAppointment')}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
