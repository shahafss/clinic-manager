'use client';

import FullCalendar from '@fullcalendar/react';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import type { EventInput } from '@fullcalendar/core';
import { useRef, useState } from 'react';

import { CalendarEventBlock } from '../CalendarEventBlock/CalendarEventBlock';
import styles from './CalendarView.module.css';

export interface CalendarViewProps {
  events: EventInput[];
  timeZone?: string;
}

export function CalendarView({ events, timeZone = 'Asia/Jerusalem' }: CalendarViewProps) {
  const calendarRef = useRef<FullCalendar>(null);
  const [viewLabel, setViewLabel] = useState<string>('Week');

  function handleDayView() {
    calendarRef.current?.getApi().changeView('timeGridDay');
    setViewLabel('Day');
  }

  function handleWeekView() {
    calendarRef.current?.getApi().changeView('timeGridWeek');
    setViewLabel('Week');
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
            Week
          </button>
          <button
            type="button"
            className={styles.viewBtn}
            onClick={handleDayView}
            data-cy="calendar-view-day"
          >
            Day
          </button>
        </div>
      </div>

      <div className={styles.calendarBody}>
        <FullCalendar
          ref={calendarRef}
          plugins={[timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          timeZone={timeZone}
          headerToolbar={false}
          events={events}
          allDaySlot={false}
          slotMinTime="07:00:00"
          slotMaxTime="22:00:00"
          height="auto"
          eventContent={(arg) => <CalendarEventBlock eventContent={arg} />}
        />
      </div>
    </div>
  );
}
