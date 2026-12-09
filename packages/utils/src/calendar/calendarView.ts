export type CalendarViewKind = 'day' | 'week' | 'month' | 'threeDay' | 'list';

const TABLET_VIEWS: readonly CalendarViewKind[] = ['day', 'week', 'month'];
const PHONE_VIEWS: readonly CalendarViewKind[] = ['day', 'threeDay', 'list', 'month'];

/** The views offered on the phone (<= 640px) or on tablet and computer. */
export function calendarViewsFor(isPhone: boolean): readonly CalendarViewKind[] {
  return isPhone ? PHONE_VIEWS : TABLET_VIEWS;
}

/** The view shown before the user chooses one: Day on phones, Week otherwise. */
export function defaultCalendarView(isPhone: boolean): CalendarViewKind {
  return isPhone ? 'day' : 'week';
}

/** The FullCalendar view that backs a view kind (`list` keeps a hidden week calendar). */
export function fullCalendarViewName(kind: CalendarViewKind): string {
  switch (kind) {
    case 'day':
      return 'timeGridDay';
    case 'week':
      return 'timeGridWeek';
    case 'threeDay':
      return 'timeGridThreeDay';
    case 'list':
      return 'timeGridWeek';
    case 'month':
      return 'dayGridMonth';
  }
}

/**
 * Carries a chosen view over when the breakpoint flips.
 * To phone: week becomes list. To tablet/computer: list and threeDay become week.
 * Day and month stay.
 */
export function adaptCalendarView(kind: CalendarViewKind, isPhone: boolean): CalendarViewKind {
  if (isPhone) return kind === 'week' ? 'list' : kind;
  return kind === 'list' || kind === 'threeDay' ? 'week' : kind;
}
