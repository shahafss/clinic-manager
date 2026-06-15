'use client';

import { currentScrollTime } from '@clinic/utils/date';
import {
  rangeContainsToday,
  formatCalendarDayTitle,
  formatCalendarMonthYear,
  formatClock,
  todayDate,
} from '@clinic/utils/calendar';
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
import { CalendarWeekModeToggle } from '../CalendarWeekModeToggle/CalendarWeekModeToggle';
import { CalendarAgendaView } from '../CalendarAgendaView/CalendarAgendaView';
import { CalendarDayGlance } from '../CalendarDayGlance/CalendarDayGlance';
import { CalendarColumnHeader } from '../CalendarColumnHeader/CalendarColumnHeader';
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
 * On mobile in agenda mode, "week" stays as timeGridWeek (kept mounted but
 * visually hidden so datesSet keeps firing for the data-fetch window).
 * In columns mode, or on desktop, "week" becomes the appropriate timeGrid.
 */
function resolveConcreteView(
  intent: 'week' | 'day',
  mobile: boolean,
  weekMode: 'agenda' | 'columns',
): string {
  if (intent === 'day') return 'timeGridDay';
  if (mobile && weekMode === 'columns') return 'timeGridThreeDay';
  if (mobile && weekMode === 'agenda') return 'timeGridWeek';
  return 'timeGridWeek';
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
  // Root element — carries the `--cal-now-label` custom property the
  // now-indicator pill renders from (FC owns the indicator DOM, so the time
  // string is fed in via CSS variable).
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentView, setCurrentView] = useState<'week' | 'day'>('week');
  // Ref mirror so the breakpoint effect reads the latest intent without
  // re-subscribing on every toggle.
  const currentViewRef = useRef<'week' | 'day'>('week');
  // Once the user picks a view explicitly, stop auto-switching the default.
  const userChoseView = useRef(false);
  // Pinned at mount so the calendar opens scrolled to the current time.
  const [scrollTime] = useState(currentScrollTime);
  const isMobile = useIsMobile();
  // Gate FullCalendar rendering until after hydration so we can pass the
  // correct initialView (mobile vs desktop) without a hydration mismatch.
  const [isMounted, setIsMounted] = useState(false);
  // Stores the resolved FC initialView string; written in the mount effect
  // before setIsMounted(true) so the value is ready on first FC render.
  const initialCalendarViewRef = useRef<string>('timeGridWeek');

  // Mobile week mode: 'agenda' (default) shows the custom list; 'columns' shows FC 3-day grid.
  const [weekMode, setWeekMode] = useState<'agenda' | 'columns'>('agenda');
  // Ref mirror for weekMode so the isMobile effect can read the latest value without
  // adding weekMode to its deps (which would cause an unwanted view-reset on toggle).
  const weekModeRef = useRef<'agenda' | 'columns'>('agenda');
  weekModeRef.current = weekMode;

  // Toolbar-derived state — updated in datesSet to avoid extra FC API calls.
  const [toolbarTitle, setToolbarTitle] = useState('');
  const [toolbarSubtitle, setToolbarSubtitle] = useState('');
  const [isToday, setIsToday] = useState(false);

  // Active window for the agenda view — kept in sync with FC's datesSet.
  const [agendaRange, setAgendaRange] = useState<{ start: Date; end: Date } | null>(null);

  function applyView(intent: 'week' | 'day') {
    currentViewRef.current = intent;
    setCurrentView(intent);
    calendarRef.current?.getApi().changeView(resolveConcreteView(intent, isMobile, weekMode));
  }

  // Resolve the correct initialView and currentView before mounting FullCalendar.
  // window.innerWidth is read directly here because useIsMobile's state update
  // (also in a useEffect) is a stale closure at this point — we can't read its
  // updated value synchronously. Both setCurrentView and setIsMounted fire in
  // the same effect so React 18 batches them into one re-render, guaranteeing
  // FullCalendar first renders with the right initialView and the right toolbar state.
  useEffect(() => {
    const mobile = window.innerWidth <= 640;
    if (mobile && !userChoseView.current) {
      const intent: 'week' | 'day' = 'day';
      currentViewRef.current = intent;
      setCurrentView(intent);
      initialCalendarViewRef.current = resolveConcreteView(intent, mobile, weekModeRef.current);
    }
    setIsMounted(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply the responsive default whenever the breakpoint flips after mount.
  useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (!api) return;
    const intent = userChoseView.current ? currentViewRef.current : isMobile ? 'day' : 'week';
    currentViewRef.current = intent;
    setCurrentView(intent);
    // weekModeRef keeps the latest weekMode without adding it to deps — this
    // effect should only re-run on breakpoint change, not on mode toggle.
    api.changeView(resolveConcreteView(intent, isMobile, weekModeRef.current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile]);

  // When weekMode toggles on mobile week view, re-apply the FC view accordingly.
  useEffect(() => {
    if (!isMobile || currentView !== 'week') return;
    calendarRef.current?.getApi().changeView(resolveConcreteView('week', isMobile, weekMode));
  }, [weekMode, isMobile, currentView]);

  // Feed the current clock time into a CSS variable so the now-indicator pill
  // (rendered by CSS on FC's indicator DOM) shows the live time. Refresh once a
  // minute. JSON.stringify wraps the value in quotes for CSS `content`.
  useEffect(() => {
    function updateNowLabel() {
      containerRef.current?.style.setProperty(
        '--cal-now-label',
        JSON.stringify(formatClock(todayDate(), locale)),
      );
    }
    updateNowLabel();
    const id = setInterval(updateNowLabel, 60_000);
    return () => clearInterval(id);
  }, [locale]);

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

  function handleDatesSet(arg: DatesSetArg) {
    const api = calendarRef.current?.getApi();
    if (api) {
      const isDayView = arg.view.type === 'timeGridDay';
      // Day view: integrate the weekday into the toolbar ("Thursday Jun 11")
      // instead of FC's bare "June 11, 2026" + a redundant column header.
      // Week/3-day views keep FC's native range title.
      setToolbarTitle(isDayView ? formatCalendarDayTitle(arg.start, locale) : api.view.title);
      const containsToday = rangeContainsToday(arg.start, arg.end);
      setIsToday(containsToday);
      setToolbarSubtitle(
        containsToday
          ? isDayView
            ? t('subtitleToday')
            : t('subtitleThisWeek')
          : formatCalendarMonthYear(arg.start, locale),
      );
    }
    setAgendaRange({ start: arg.start, end: arg.end });
    onDatesSet?.(arg);
  }

  function handleAgendaEventClick(id: string) {
    if (!onEventClick) return;
    // Find the matching FC event and fire the standard handler path.
    const api = calendarRef.current?.getApi();
    if (!api) return;
    const fcEvent = api.getEventById(id);
    if (!fcEvent) return;
    // Build a minimal EventClickArg-compatible object and call the handler.
    onEventClick({ event: fcEvent } as EventClickArg);
  }

  // In agenda mode on mobile week view, FC is kept mounted but visually hidden
  // so its datesSet callback continues to drive the data-fetch window.
  const showAgenda = isMobile && currentView === 'week' && weekMode === 'agenda';
  const showWeekModeToggle = isMobile && currentView === 'week';
  // Desktop Day view shows the "Day at a glance" summary rail alongside the grid.
  const showDayGlance = !isMobile && currentView === 'day';

  return (
    <div
      ref={containerRef}
      className="flex flex-col flex-1 min-h-0 bg-surface border border-solid border-line rounded-md overflow-hidden"
      data-cy="calendar-container"
    >
      <CalendarViewToolbar
        title={toolbarTitle}
        subtitle={toolbarSubtitle}
        isToday={isToday}
        currentView={currentView}
        onToday={handleToday}
        onPrev={handlePrev}
        onNext={handleNext}
        onWeekView={handleWeekView}
        onDayView={handleDayView}
        {...(onNewAppointment && { onNewAppointment })}
      />

      {/* Mobile week-mode toggle — only shown when isMobile && currentView==='week' */}
      {showWeekModeToggle && (
        <div className="flex justify-center px-4 py-2 border-b border-line bg-surface">
          <CalendarWeekModeToggle mode={weekMode} onChange={setWeekMode} />
        </div>
      )}

      <div className="flex-1 min-h-0 flex">
        {/* Grid column (FC + mobile agenda overlay) */}
        <div className="flex-1 min-w-0 relative">
          {/* FullCalendar — deferred until after hydration so initialView is
              computed from actual viewport width; hidden (not unmounted) in agenda mode */}
          <div className={showAgenda ? 'sr-only absolute inset-0' : 'h-full'}>
            {isMounted && (
              <FullCalendar
                ref={calendarRef}
                plugins={[timeGridPlugin, interactionPlugin]}
                initialView={initialCalendarViewRef.current}
                views={{
                  timeGridThreeDay: { type: 'timeGrid', duration: { days: 3 } },
                }}
                locale={locale}
                direction={locale === 'he' ? 'rtl' : 'ltr'}
                timeZone={timeZone}
                headerToolbar={false}
                // Day view: hide FC's redundant single-column day header (the
                // weekday is shown in the toolbar title instead).
                dayHeaders={currentView !== 'day'}
                dayHeaderContent={(arg) => (
                  <CalendarColumnHeader date={arg.date} isToday={arg.isToday} locale={locale} />
                )}
                events={events}
                allDaySlot={false}
                nowIndicator
                scrollTime={scrollTime}
                height="100%"
                stickyHeaderDates
                slotDuration="01:00:00"
                slotLabelInterval="01:00:00"
                slotLabelFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
                snapDuration="00:15:00"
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
                datesSet={handleDatesSet}
                eventContent={(arg) => <CalendarEventBlock eventContent={arg} />}
              />
            )}
          </div>

          {/* Agenda overlay — visible only in agenda mode */}
          {showAgenda && agendaRange && (
            <CalendarAgendaView
              events={events}
              rangeStart={agendaRange.start}
              rangeEnd={agendaRange.end}
              locale={locale}
              onEventClick={handleAgendaEventClick}
            />
          )}
        </div>

        {/* Desktop Day-view summary rail */}
        {showDayGlance && agendaRange && (
          <CalendarDayGlance
            events={events}
            rangeStart={agendaRange.start}
            rangeEnd={agendaRange.end}
            locale={locale}
            onEventClick={handleAgendaEventClick}
          />
        )}
      </div>
    </div>
  );
}
