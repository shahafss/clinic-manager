'use client';

import { useTranslations } from 'next-intl';

import styles from './CalendarViewToolbar.module.css';

export interface CalendarViewToolbarProps {
  currentView: 'week' | 'day';
  viewLabel: string;
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
  onWeekView: () => void;
  onDayView: () => void;
  onNewAppointment?: () => void;
}

export function CalendarViewToolbar({
  currentView,
  viewLabel,
  onToday,
  onPrev,
  onNext,
  onWeekView,
  onDayView,
  onNewAppointment,
}: CalendarViewToolbarProps) {
  const t = useTranslations('calendar');

  return (
    <div className={styles.toolbar}>
      <div className={styles.navGroup}>
        <button
          type="button"
          className={styles.todayBtn}
          onClick={onToday}
          data-cy="calendar-today"
        >
          {t('today')}
        </button>
        <button
          type="button"
          className={styles.navBtn}
          onClick={onPrev}
          data-cy="calendar-nav-prev"
        >
          ‹
        </button>
        <button
          type="button"
          className={styles.navBtn}
          onClick={onNext}
          data-cy="calendar-nav-next"
        >
          ›
        </button>
      </div>
      <span className={styles.viewLabel} data-cy="calendar-view-label">
        {viewLabel}
      </span>
      <div className={styles.endGroup}>
        <div className={styles.viewGroup}>
          <button
            type="button"
            className={
              currentView === 'week' ? `${styles.viewBtn} ${styles.viewBtnActive}` : styles.viewBtn
            }
            onClick={onWeekView}
            data-cy="calendar-view-week"
          >
            {t('weekView')}
          </button>
          <button
            type="button"
            className={
              currentView === 'day' ? `${styles.viewBtn} ${styles.viewBtnActive}` : styles.viewBtn
            }
            onClick={onDayView}
            data-cy="calendar-view-day"
          >
            {t('dayView')}
          </button>
        </div>
        {onNewAppointment && (
          <button
            type="button"
            className={styles.newBtn}
            onClick={onNewAppointment}
            aria-label={t('newAppointment')}
            title={t('newAppointment')}
            data-cy="open-create-appointment"
          >
            +
          </button>
        )}
      </div>
    </div>
  );
}
