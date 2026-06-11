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

export interface CalendarViewProps {
  events: EventInput[];
  locale?: string;
  timeZone?: string;
  onDateSelect?: (arg: DateSelectArg) => void;
  onEventClick?: (arg: EventClickArg) => void;
  onEventDrop?: (arg: EventDropArg) => void;
  onEventResize?: (arg: EventResizeDoneArg) => void;
  onDatesSet?: (arg: DatesSetArg) => void;
  onNewAppointment?: () => void;
}

/**
 * Resolves the "week"/"day" toggle intent to a concrete FullCalendar view.
 * On mobile, "week" becomes a 3-day grid — seven columns are mathematically too
 * narrow for readable text on a phone, so we never render them (Phase 4.2).
 */
function resolveConcreteView(intent: 'week' | 'day', mobile: boolean): string {
  if (intent === 'day') return 'timeGridDay';
  return mobile ? 'timeGridThreeDay' : 'timeGridWeek';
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
  onNewAppointment,
}: CalendarViewProps) {
  const t = useTranslations('calendar');
  const calendarRef = useRef<FullCalendar>(null);
  const [currentView, setCurrentView] = useState<'week' | 'day'>('week');
  // Ref mirror so the breakpoint effect reads the latest intent without
  // re-subscribing on every toggle.
  const currentViewRef = useRef<'week' | 'day'>('week');
  // Once the user picks a view explicitly, stop auto-switching the default.
  const userChoseView = useRef(false);
  // Pinned at mount so the calendar opens scrolled to the current time.
  const [scrollTime] = useState(currentScrollTime);
  const isMobile = useIsMobile();

  const viewLabel = currentView === 'week' ? t('weekView') : t('dayView');

  function applyView(intent: 'week' | 'day') {
    currentViewRef.current = intent;
    setCurrentView(intent);
    calendarRef.current?.getApi().changeView(resolveConcreteView(intent, isMobile));
  }

  // Apply the responsive default on mount and whenever the breakpoint flips.
  // `initialView` (week) is only read once; this corrects to Day on phones and
  // remaps a "week" intent to the 3-day grid / 7-day grid for the breakpoint.
  useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (!api) return;
    const intent = userChoseView.current ? currentViewRef.current : isMobile ? 'day' : 'week';
    currentViewRef.current = intent;
    setCurrentView(intent);
    api.changeView(resolveConcreteView(intent, isMobile));
  }, [isMobile]);

  function handleDayView() {
    userChoseView.current = true;
    applyView('day');
  }

  function handleWeekView() {
    userChoseView.current = true;
    applyView('week');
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
    <div
      className="flex flex-col flex-1 min-h-0 bg-surface border border-line rounded-md overflow-hidden"
      data-cy="calendar-container"
    >
      <CalendarViewToolbar
        currentView={currentView}
        viewLabel={viewLabel}
        onToday={handleToday}
        onPrev={handlePrev}
        onNext={handleNext}
        onWeekView={handleWeekView}
        onDayView={handleDayView}
        {...(onNewAppointment && { onNewAppointment })}
      />

      <div className="flex-1 min-h-0">
        <FullCalendar
          ref={calendarRef}
          plugins={[timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          views={{
            timeGridThreeDay: { type: 'timeGrid', duration: { days: 3 } },
          }}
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
