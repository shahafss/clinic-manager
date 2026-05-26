'use client';

import { currentScrollTime } from '@clinic/utils/date';
import FullCalendar from '@fullcalendar/react';
import interactionPlugin, { type EventResizeDoneArg } from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import type {
  DateSelectArg,
  DatesSetArg,
  EventClickArg,
  EventDropArg,
  EventInput,
} from '@fullcalendar/core';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { CalendarEventBlock } from '../CalendarEventBlock/CalendarEventBlock';
import styles from './CalendarView.module.css';

export interface CalendarViewProps {
  events: EventInput[];
  locale?: string;
  timeZone?: string;
  onDateSelect?: (arg: DateSelectArg) => void;
  onEventClick?: (arg: EventClickArg) => void;
  onEventDrop?: (arg: EventDropArg) => void;
  onEventResize?: (arg: EventResizeDoneArg) => void;
  onDatesSet?: (arg: DatesSetArg) => void;
}

export function CalendarView({
  events,
  locale = 'he',
  timeZone = 'local',
  onDateSelect,
  onEventClick,
  onEventDrop,
  onEventResize,
  onDatesSet,
}: CalendarViewProps) {
  const t = useTranslations('calendar');
  const calendarRef = useRef<FullCalendar>(null);
  const [currentView, setCurrentView] = useState<'week' | 'day'>('week');
  // Pinned at mount so the calendar opens scrolled to the current time.
  const [scrollTime] = useState(currentScrollTime);

  const viewLabel = currentView === 'week' ? t('weekView') : t('dayView');

  function handleDayView() {
    calendarRef.current?.getApi().changeView('timeGridDay');
    setCurrentView('day');
  }

  function handleWeekView() {
    calendarRef.current?.getApi().changeView('timeGridWeek');
    setCurrentView('week');
  }

  function handleToday() {
    calendarRef.current?.getApi().today();
  }

  function handlePrev() {
    calendarRef.current?.getApi().prev();
  }

  function handleNext() {
    calendarRef.current?.getApi().next();
  }

  return (
    <div className={styles.wrapper} data-cy="calendar-container">
      <div className={styles.toolbar}>
        <div className={styles.navGroup}>
          <button
            type="button"
            className={styles.todayBtn}
            onClick={handleToday}
            data-cy="calendar-today"
          >
            {t('today')}
          </button>
          <button
            type="button"
            className={styles.navBtn}
            onClick={handlePrev}
            data-cy="calendar-nav-prev"
          >
            ‹
          </button>
          <button
            type="button"
            className={styles.navBtn}
            onClick={handleNext}
            data-cy="calendar-nav-next"
          >
            ›
          </button>
        </div>
        <span className={styles.viewLabel} data-cy="calendar-view-label">
          {viewLabel}
        </span>
        <div className={styles.viewGroup}>
          <button
            type="button"
            className={styles.viewBtn}
            onClick={handleWeekView}
            data-cy="calendar-view-week"
          >
            {t('weekView')}
          </button>
          <button
            type="button"
            className={styles.viewBtn}
            onClick={handleDayView}
            data-cy="calendar-view-day"
          >
            {t('dayView')}
          </button>
        </div>
      </div>

      <div className={styles.calendarBody}>
        <FullCalendar
          ref={calendarRef}
          plugins={[timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          locale={locale}
          direction={locale === 'he' ? 'rtl' : 'ltr'}
          timeZone={timeZone}
          headerToolbar={false}
          events={events}
          allDaySlot={false}
          nowIndicator
          scrollTime={scrollTime}
          height="100%"
          stickyHeaderDates
          selectable={Boolean(onDateSelect)}
          editable={Boolean(onEventDrop ?? onEventResize)}
          eventStartEditable={Boolean(onEventDrop)}
          eventDurationEditable={Boolean(onEventResize)}
          {...(onDateSelect && { select: onDateSelect })}
          {...(onEventClick && { eventClick: onEventClick })}
          {...(onEventDrop && { eventDrop: onEventDrop })}
          {...(onEventResize && { eventResize: onEventResize })}
          {...(onDatesSet && { datesSet: onDatesSet })}
          eventContent={(arg) => <CalendarEventBlock eventContent={arg} />}
        />
      </div>
    </div>
  );
}
