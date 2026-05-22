'use client';

import type { EventContentArg } from '@fullcalendar/core';

import styles from './CalendarEventBlock.module.css';

export interface CalendarEventBlockProps {
  eventContent: EventContentArg;
}

export function CalendarEventBlock({ eventContent }: CalendarEventBlockProps) {
  const { event } = eventContent;
  const colorHex = event.extendedProps['colorHex'] as string | undefined;
  const statusLabel = event.extendedProps['status'] as string | undefined;

  return (
    <div
      className={styles.block}
      style={{ backgroundColor: colorHex }}
      data-cy="calendar-event-block"
    >
      <span className={styles.title}>{event.title}</span>
      {statusLabel && <span className={styles.status}>{statusLabel}</span>}
    </div>
  );
}
