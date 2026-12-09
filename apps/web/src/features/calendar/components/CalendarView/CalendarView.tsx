'use client';

import { currentScrollTime, minutesBetween, toLocalDateValue } from '@clinic/utils/date';
import {
  adaptCalendarView,
  calendarViewsFor,
  defaultCalendarView,
  formatCalendarDayTitle,
  formatCalendarFullDate,
  formatCalendarMonthYear,
  formatCalendarWeekdayShort,
  formatClock,
  fullCalendarViewName,
  groupEventsByDay,
  initialMonthSelection,
  isInMonth,
  monthGridDays,
  rangeContainsToday,
  todayDate,
} from '@clinic/utils/calendar';
import type { CalendarItem, CalendarViewKind } from '@clinic/utils/calendar';
import dayGridPlugin from '@fullcalendar/daygrid';
import FullCalendar from '@fullcalendar/react';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import type { DatesSetArg, DayCellContentArg, DayHeaderContentArg } from '@fullcalendar/core';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { JSX } from 'react';

import { Fab } from '@/components/ui/Fab/Fab';

import { CalendarMonthChip } from '../CalendarMonthChip/CalendarMonthChip';
import { CalendarMonthDayList } from '../CalendarMonthDayList/CalendarMonthDayList';
import { CalendarMonthDots } from '../CalendarMonthDots/CalendarMonthDots';
import { CalendarEventBlock } from '../CalendarEventBlock/CalendarEventBlock';
import { CalendarViewToolbar } from '../CalendarViewToolbar/CalendarViewToolbar';
import { CalendarAgendaView } from '../CalendarAgendaView/CalendarAgendaView';
import { CalendarDayGlance } from '../CalendarDayGlance/CalendarDayGlance';
import { CalendarColumnHeader } from '../CalendarColumnHeader/CalendarColumnHeader';
import { useIsMobile } from '../../hooks/useIsMobile';

export interface CalendarViewProps {
  items: CalendarItem[];
  locale?: string;
  timeZone?: string;
  onOpenAppointment: (id: string) => void;
  onMoveAppointment: (id: string, startIso: string, revert: () => void) => void;
  onResizeAppointment: (id: string, durationMin: number, revert: () => void) => void;
  onSelectRange: (startIso: string, durationMin: number) => void;
  onNewAppointment: () => void;
  onDatesSet?: (arg: DatesSetArg) => void;
}

export function CalendarView({
  items,
  locale = 'he',
  timeZone = 'local',
  onOpenAppointment,
  onMoveAppointment,
  onResizeAppointment,
  onSelectRange,
  onNewAppointment,
  onDatesSet,
}: CalendarViewProps): JSX.Element {
  const t = useTranslations('calendar');
  const tCommon = useTranslations('common');
  const calendarRef = useRef<FullCalendar>(null);
  // Root element: carries the `--cal-now-label` custom property the current-time label
  // renders from (FC owns the indicator DOM, so the time string is fed in via CSS variable).
  const containerRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const [viewKind, setViewKind] = useState<CalendarViewKind>(defaultCalendarView(false));
  // Ref mirror so the breakpoint effect reads the latest kind without re-subscribing.
  const viewKindRef = useRef<CalendarViewKind>(viewKind);
  // Once the user picks a view explicitly, stop auto-switching to the width's default.
  const userChoseView = useRef(false);
  // Pinned at mount so the calendar opens scrolled to the current time.
  const [scrollTime] = useState(currentScrollTime);
  // Gate FullCalendar rendering until after hydration so the right initialView (phone or
  // not) is passed without a hydration mismatch.
  const [isMounted, setIsMounted] = useState(false);
  const initialCalendarViewRef = useRef<string>(fullCalendarViewName(viewKind));

  // Toolbar-derived state, updated in datesSet to avoid extra FC API calls.
  const [toolbarTitle, setToolbarTitle] = useState('');
  const [toolbarSubtitle, setToolbarSubtitle] = useState('');
  const [isToday, setIsToday] = useState(false);
  // The visible window, kept in sync with FC's datesSet (drives the List and the Day panel).
  const [agendaRange, setAgendaRange] = useState<{ start: Date; end: Date } | null>(null);
  // The shown month (for the phone Month): its own bounds, the visible grid range and the
  // selected day. Null while any other view is showing.
  const [monthState, setMonthState] = useState<{
    start: Date;
    end: Date;
    rangeStart: Date;
    rangeEnd: Date;
    selected: Date;
  } | null>(null);

  const itemsById = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  // FullCalendar only gets what it needs to place a block; the block reads the item by id.
  const events = useMemo(
    () =>
      items.map((item) => ({
        id: item.id,
        start: item.start,
        end: item.end,
        title: item.treatmentName,
      })),
    [items],
  );

  // Per local day, in start-time order: the phone Month's dots and its day list.
  // Depends on the grid's range only, so choosing a day does not regroup the grid.
  const gridStart = monthState?.rangeStart;
  const gridEnd = monthState?.rangeEnd;
  const monthItemsByDay = useMemo(() => {
    if (!gridStart || !gridEnd) return new Map<string, CalendarItem[]>();
    return new Map(
      groupEventsByDay(items, gridStart, gridEnd).map((group) => [
        toLocalDateValue(group.day),
        group.events,
      ]),
    );
  }, [items, gridStart, gridEnd]);

  function recordViewKind(kind: CalendarViewKind) {
    viewKindRef.current = kind;
    setViewKind(kind);
  }

  function applyViewKind(kind: CalendarViewKind, date?: Date) {
    recordViewKind(kind);
    // `changeView` keeps the date in view unless a date is given.
    calendarRef.current?.getApi().changeView(fullCalendarViewName(kind), date);
  }

  // A day number or an empty area in Month opens that day. It counts as the user choosing a
  // view, so a later breakpoint change adapts Day instead of resetting to the width's default.
  function openDay(date: Date) {
    userChoseView.current = true;
    applyViewKind('day', date);
  }

  // "+N more" in Month: same view choice as `openDay`, but FullCalendar does the navigation
  // itself (see `moreLinkClick`), so only the React state is recorded here.
  function recordDayChosen() {
    userChoseView.current = true;
    recordViewKind('day');
  }

  // Resolve the width's default view before mounting FullCalendar. `window.innerWidth` is read
  // directly because useIsMobile's own state update is not yet visible in this effect.
  useEffect(() => {
    const kind = defaultCalendarView(window.innerWidth <= 640);
    viewKindRef.current = kind;
    setViewKind(kind);
    initialCalendarViewRef.current = fullCalendarViewName(kind);
    setIsMounted(true);
  }, []);

  // When the breakpoint flips after mount: the default of the new width until the user has
  // chosen a view, then the chosen view carried over (week <-> list, 3 days -> week).
  useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (!api) return;
    const next = userChoseView.current
      ? adaptCalendarView(viewKindRef.current, isMobile)
      : defaultCalendarView(isMobile);
    viewKindRef.current = next;
    setViewKind(next);
    api.changeView(fullCalendarViewName(next));
  }, [isMobile]);

  // Feed the current clock time into a CSS variable so the gutter label (drawn by CSS on FC's
  // indicator DOM) shows the live time. Refresh once a minute. JSON.stringify wraps the value
  // in quotes for CSS `content`.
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

  function handleViewChange(kind: CalendarViewKind) {
    userChoseView.current = true;
    // On a phone Month, Day opens the selected day, not FullCalendar's current date.
    const phoneMonthDay = isMobile && viewKind === 'month' && kind === 'day' && monthState;
    applyViewKind(kind, phoneMonthDay ? monthState.selected : undefined);
  }

  // FullCalendar fires no `datesSet` when Today lands on the month already shown, so the
  // phone Month's selection moves back to today here.
  function handleToday() {
    calendarRef.current?.getApi().today();
    const today = todayDate();
    setMonthState((prev) =>
      prev && isInMonth(today, prev.start, prev.end) ? { ...prev, selected: today } : prev,
    );
  }

  function handleDatesSet(arg: DatesSetArg) {
    // Read everything from `arg`, not calendarRef: FullCalendar fires the initial datesSet
    // from its own componentDidMount, before React attaches the ref.
    const isDayView = arg.view.type === 'timeGridDay';
    const isMonthView = arg.view.type === 'dayGridMonth';
    // Day view puts the weekday in the title ("Thursday Jun 11"); the other views keep FC's
    // own range title.
    setToolbarTitle(isDayView ? formatCalendarDayTitle(arg.start, locale) : arg.view.title);
    // A month's visible range includes neighbouring days: use the month itself.
    const containsToday = rangeContainsToday(arg.view.currentStart, arg.view.currentEnd);
    setIsToday(containsToday);
    if (isMonthView) {
      setToolbarSubtitle(containsToday ? t('subtitleThisMonth') : '');
    } else if (containsToday) {
      setToolbarSubtitle(isDayView ? t('subtitleToday') : t('subtitleThisWeek'));
    } else {
      setToolbarSubtitle(formatCalendarMonthYear(arg.start, locale));
    }
    setAgendaRange({ start: arg.start, end: arg.end });
    setMonthState(
      isMonthView
        ? {
            start: arg.view.currentStart,
            end: arg.view.currentEnd,
            rangeStart: arg.start,
            rangeEnd: arg.end,
            selected: initialMonthSelection(
              arg.view.currentStart,
              arg.view.currentEnd,
              todayDate(),
            ),
          }
        : null,
    );
    onDatesSet?.(arg);
  }

  function renderMonthHeader(arg: DayHeaderContentArg): string {
    return formatCalendarWeekdayShort(arg.date, locale);
  }

  function renderMoreLink(arg: { num: number }): string {
    return t('moreLink', { count: arg.num });
  }

  // The visible digit stays; the number link is named by the full date (read out instead).
  function renderMonthDayNumber(arg: DayCellContentArg): JSX.Element {
    return (
      <>
        <span aria-hidden="true">{arg.dayNumberText}</span>
        <span className="sr-only">{formatCalendarFullDate(arg.date, locale)}</span>
      </>
    );
  }

  function renderColumnHeader(arg: DayHeaderContentArg): JSX.Element {
    return <CalendarColumnHeader date={arg.date} isToday={arg.isToday} locale={locale} />;
  }

  // In List mode on a phone, FullCalendar stays mounted but hidden (and inert, so it is
  // neither focusable nor read) so its datesSet keeps driving the data-fetch window.
  const showAgenda = isMobile && viewKind === 'list';
  // The phone Month: FullCalendar stays mounted and hidden in `dayGridMonth`, like the List.
  const showPhoneMonth = isMobile && viewKind === 'month' && monthState !== null;
  const hideCalendar = showAgenda || (isMobile && viewKind === 'month');
  // The Day view shows the "Day at a glance" panel on tablet and computer.
  const showDayGlance = !isMobile && viewKind === 'day';

  return (
    <div ref={containerRef} className="flex min-h-0 flex-1 flex-col" data-cy="calendar-container">
      <CalendarViewToolbar
        title={toolbarTitle}
        subtitle={toolbarSubtitle}
        isToday={isToday}
        viewKind={viewKind}
        views={calendarViewsFor(isMobile)}
        onViewChange={handleViewChange}
        onToday={handleToday}
        onPrev={() => calendarRef.current?.getApi().prev()}
        onNext={() => calendarRef.current?.getApi().next()}
        // On a phone the floating button plays the New appointment role (rendered last).
        {...(!isMobile && { onNewAppointment })}
        isMobile={isMobile}
      />

      <div className="flex min-h-0 flex-1">
        {/* Grid column (FullCalendar, plus the List on a phone) */}
        <div className="relative min-w-0 flex-1">
          <div
            inert={hideCalendar}
            aria-hidden={hideCalendar || undefined}
            className={hideCalendar ? 'sr-only absolute inset-0' : 'h-full'}
          >
            {isMounted && (
              <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView={initialCalendarViewRef.current}
                views={{
                  timeGrid: { dayHeaderContent: renderColumnHeader },
                  timeGridThreeDay: { type: 'timeGrid', duration: { days: 3 } },
                  // No range selection in Month: clicking a day never opens a new appointment.
                  dayGridMonth: {
                    fixedWeekCount: false,
                    showNonCurrentDates: true,
                    dayMaxEvents: 3,
                    eventDisplay: 'block',
                    selectable: false,
                    eventDurationEditable: false,
                    dayHeaderContent: renderMonthHeader,
                    // Only here: set globally, Week and 3-day headers would become links.
                    navLinks: true,
                    navLinkDayClick: (date) => openDay(date),
                    dayCellContent: renderMonthDayNumber,
                    // "+N more" opens that day in Day view, never FullCalendar's popover (a
                    // void return would open it). The returned view name makes FullCalendar
                    // zoom to that view and day itself; its date argument is an internal value,
                    // not a local Date, so we only record the state and never call changeView.
                    moreLinkClick: () => {
                      recordDayChosen();
                      return fullCalendarViewName('day');
                    },
                    navLinkHint: (_dateStr: string, date: Date) =>
                      formatCalendarFullDate(date, locale),
                  },
                }}
                locale={locale}
                direction={locale === 'he' ? 'rtl' : 'ltr'}
                timeZone={timeZone}
                headerToolbar={false}
                // Day view: hide FC's redundant single-column header (the weekday is in the
                // toolbar title instead).
                dayHeaders={viewKind !== 'day'}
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
                // Keeps a 5 to 15 minute appointment one readable line.
                eventMinHeight={20}
                // Every event is focusable and opens with Enter.
                eventInteractive
                moreLinkClick="popover"
                moreLinkContent={renderMoreLink}
                moreLinkHint={(count) => t('moreLinkHint', { count })}
                closeHint={tCommon('close')}
                {...(isMobile && { eventMaxStack: 2 })}
                selectable
                editable
                select={(arg) =>
                  onSelectRange(arg.startStr, minutesBetween(arg.startStr, arg.endStr))
                }
                dateClick={(arg) => {
                  if (arg.view.type === 'dayGridMonth') openDay(arg.date);
                }}
                eventClick={(arg) => onOpenAppointment(arg.event.id)}
                eventDrop={(arg) => {
                  const start = arg.event.start;
                  if (!start) {
                    arg.revert();
                    return;
                  }
                  onMoveAppointment(arg.event.id, start.toISOString(), arg.revert);
                }}
                eventResize={(arg) => {
                  const start = arg.event.start;
                  const end = arg.event.end;
                  if (!start || !end) {
                    arg.revert();
                    return;
                  }
                  onResizeAppointment(
                    arg.event.id,
                    minutesBetween(start.toISOString(), end.toISOString()),
                    arg.revert,
                  );
                }}
                datesSet={handleDatesSet}
                eventContent={(arg) => {
                  const item = itemsById.get(arg.event.id);
                  if (!item) return arg.event.title;
                  return arg.view.type === 'dayGridMonth' ? (
                    <CalendarMonthChip item={item} locale={locale} />
                  ) : (
                    <CalendarEventBlock item={item} locale={locale} />
                  );
                }}
              />
            )}
          </div>

          {/* The phone Month: dots grid and the selected day's list */}
          {showPhoneMonth && monthState && (
            <div className="flex h-full flex-col">
              <CalendarMonthDots
                days={monthGridDays(monthState.rangeStart, monthState.rangeEnd)}
                monthStart={monthState.start}
                monthEnd={monthState.end}
                itemsByDay={monthItemsByDay}
                selected={monthState.selected}
                onSelect={(day) =>
                  setMonthState((prev) => (prev ? { ...prev, selected: day } : prev))
                }
                locale={locale}
              />
              <CalendarMonthDayList
                day={monthState.selected}
                items={monthItemsByDay.get(toLocalDateValue(monthState.selected)) ?? []}
                locale={locale}
                onEventClick={onOpenAppointment}
              />
            </div>
          )}

          {/* The List: visible only on a phone in List mode */}
          {showAgenda && agendaRange && (
            <CalendarAgendaView
              items={items}
              rangeStart={agendaRange.start}
              rangeEnd={agendaRange.end}
              locale={locale}
              onEventClick={onOpenAppointment}
            />
          )}
        </div>

        {showDayGlance && agendaRange && (
          <CalendarDayGlance
            items={items}
            rangeStart={agendaRange.start}
            rangeEnd={agendaRange.end}
            locale={locale}
            onEventClick={onOpenAppointment}
          />
        )}
      </div>

      {isMobile && (
        <Fab
          icon="plus"
          aria-label={t('newAppointment')}
          onClick={onNewAppointment}
          data-cy="open-create-appointment"
        />
      )}
    </div>
  );
}
