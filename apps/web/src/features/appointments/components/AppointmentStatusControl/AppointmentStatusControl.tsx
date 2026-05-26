'use client';

import { schemas } from '@clinic/shared';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import styles from './AppointmentStatusControl.module.css';

export interface AppointmentStatusControlProps {
  currentStatus: schemas.AppointmentStatus;
  onTransition: (status: schemas.AppointmentStatus) => void;
}

export function AppointmentStatusControl({
  currentStatus,
  onTransition,
}: AppointmentStatusControlProps) {
  const t = useTranslations('appointments');

  return (
    <div className={styles.wrapper} data-cy="appointment-status-control">
      <span className={styles.label}>{t('field.status')}</span>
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
              {t(`status.${status}`)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
