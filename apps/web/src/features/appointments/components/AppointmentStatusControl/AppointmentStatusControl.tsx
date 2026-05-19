'use client';

import { schemas } from '@clinic/shared';
import clsx from 'clsx';

import styles from './AppointmentStatusControl.module.css';

const STATUS_LABELS: Record<schemas.AppointmentStatus, string> = {
  SCHEDULED: 'Scheduled',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No-show',
};

export interface AppointmentStatusControlProps {
  currentStatus: schemas.AppointmentStatus;
  onTransition: (status: schemas.AppointmentStatus) => void;
}

export function AppointmentStatusControl({
  currentStatus,
  onTransition,
}: AppointmentStatusControlProps) {
  return (
    <div className={styles.wrapper} data-cy="appointment-status-control">
      <span className={styles.label}>Status</span>
      <div className={styles.actions}>
        {schemas.appointmentStatusSchema.options.map((status) => {
          const isCurrent = status === currentStatus;
          return (
            <button
              key={status}
              type="button"
              className={clsx(styles.statusBtn, isCurrent && styles.statusBtnActive)}
              data-cy={`status-btn-${status}`}
              aria-pressed={isCurrent}
              disabled={isCurrent}
              onClick={() => onTransition(status)}
            >
              {STATUS_LABELS[status]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
