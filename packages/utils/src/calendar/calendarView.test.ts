import {
  adaptCalendarView,
  calendarViewsFor,
  defaultCalendarView,
  fullCalendarViewName,
} from './calendarView';

import type { CalendarViewKind } from './calendarView';

describe('calendarViewsFor', () => {
  it('offers day, week and month on tablet and computer', () => {
    expect(calendarViewsFor(false)).toEqual(['day', 'week', 'month']);
  });

  it('offers day, threeDay, list and month on the phone', () => {
    expect(calendarViewsFor(true)).toEqual(['day', 'threeDay', 'list', 'month']);
  });
});

describe('defaultCalendarView', () => {
  it('is day on the phone', () => {
    expect(defaultCalendarView(true)).toBe('day');
  });

  it('is week on tablet and computer', () => {
    expect(defaultCalendarView(false)).toBe('week');
  });

  it('is always one of the offered views', () => {
    expect(calendarViewsFor(true)).toContain(defaultCalendarView(true));
    expect(calendarViewsFor(false)).toContain(defaultCalendarView(false));
  });
});

describe('fullCalendarViewName', () => {
  it.each<[CalendarViewKind, string]>([
    ['day', 'timeGridDay'],
    ['week', 'timeGridWeek'],
    ['threeDay', 'timeGridThreeDay'],
    ['list', 'timeGridWeek'],
    ['month', 'dayGridMonth'],
  ])('maps %s to %s', (kind, name) => {
    expect(fullCalendarViewName(kind)).toBe(name);
  });
});

describe('adaptCalendarView', () => {
  it.each<[CalendarViewKind, CalendarViewKind]>([
    ['day', 'day'],
    ['week', 'list'],
    ['month', 'month'],
    ['threeDay', 'threeDay'],
    ['list', 'list'],
  ])('to the phone: %s becomes %s', (kind, expected) => {
    expect(adaptCalendarView(kind, true)).toBe(expected);
  });

  it.each<[CalendarViewKind, CalendarViewKind]>([
    ['day', 'day'],
    ['week', 'week'],
    ['month', 'month'],
    ['threeDay', 'week'],
    ['list', 'week'],
  ])('to tablet/computer: %s becomes %s', (kind, expected) => {
    expect(adaptCalendarView(kind, false)).toBe(expected);
  });
});
