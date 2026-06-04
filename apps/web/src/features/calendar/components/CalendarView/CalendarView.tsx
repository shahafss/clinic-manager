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
import { useEffect, useRef, useState } from 'react';

import { CalendarEventBlock } from '../CalendarEventBlock/CalendarEventBlock';
import { CalendarViewToolbar } from '../CalendarViewToolbar/CalendarViewToolbar';
import { useIsMobile } from '../../hooks/useIsMobile';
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
  const isMobile = useIsMobile();
  // Once the user picks a view explicitly, stop auto-switching on breakpoint changes.
  const userChoseView = useRef(false);

  const viewLabel = currentView === 'week' ? t('weekView') : t('dayView');

  // Default to Day view on phones, Week on desktop. `initialView` is read once at
  // mount (SSR default = week); this applies the responsive default after the
  // matchMedia subscription resolves. Feature 004 research D2.
  useEffect(() => {
    if (userChoseView.current) return;
    const api = calendarRef.current?.getApi();
    if (!api) return;
    if (isMobile) {
      api.changeView('timeGridDay');
      setCurrentView('day');
    } else {
      api.changeView('timeGridWeek');
      setCurrentView('week');
    }
  }, [isMobile]);

  function handleDayView() {
    userChoseView.current = true;
    calendarRef.current?.getApi().changeView('timeGridDay');
    setCurrentView('day');
  }

  function handleWeekView() {
    userChoseView.current = true;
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
      <CalendarViewToolbar
        currentView={currentView}
        viewLabel={viewLabel}
        onToday={handleToday}
        onPrev={handlePrev}
        onNext={handleNext}
        onWeekView={handleWeekView}
        onDayView={handleDayView}
      />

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
          slotDuration="01:00:00"
          slotLabelInterval="01:00:00"
          snapDuration="00:15:00"
          expandRows
          slotEventOverlap={false}
          moreLinkClick="popover"
          moreLinkContent={(arg) => t('moreLink', { count: arg.num })}
          {...(isMobile && { eventMaxStack: 2 })}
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
