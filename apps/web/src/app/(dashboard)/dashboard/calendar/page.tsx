import type { EventInput } from '@fullcalendar/core';

import { date } from '@clinic/utils';

import { CalendarView } from '@/features/calendar/components/CalendarView/CalendarView';

const { isoFromNow } = date;

const MOCK_EVENTS: EventInput[] = [
  {
    id: 'mock-1',
    title: 'General consultation',
    start: isoFromNow(0, 9),
    end: isoFromNow(0, 10),
    extendedProps: { colorHex: '#3B82F6', status: 'Scheduled' },
  },
  {
    id: 'mock-2',
    title: 'Cosmetic',
    start: isoFromNow(0, 11),
    end: isoFromNow(0, 11, 45),
    extendedProps: { colorHex: '#A855F7', status: 'Confirmed' },
  },
  {
    id: 'mock-3',
    title: 'Pain relief',
    start: isoFromNow(1, 10),
    end: isoFromNow(1, 10, 30),
    extendedProps: { colorHex: '#22C55E', status: 'Scheduled' },
  },
  {
    id: 'mock-4',
    title: 'General consultation',
    start: isoFromNow(2, 14),
    end: isoFromNow(2, 15),
    extendedProps: { colorHex: '#3B82F6', status: 'Completed' },
  },
  {
    id: 'mock-5',
    title: 'Cosmetic',
    start: isoFromNow(3, 9, 30),
    end: isoFromNow(3, 10, 15),
    extendedProps: { colorHex: '#A855F7', status: 'Scheduled' },
  },
];

export default function CalendarPage() {
  return (
    <section>
      <h1>Calendar</h1>
      <CalendarView events={MOCK_EVENTS} timeZone="Asia/Jerusalem" />
    </section>
  );
}
