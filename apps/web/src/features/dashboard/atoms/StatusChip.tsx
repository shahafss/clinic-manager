'use client';

import { useTranslations } from 'next-intl';
import { schemas } from '@clinic/shared';

import { appointmentStatusToChip } from '@clinic/utils/dashboard';

import styles from './StatusChip.module.css';

interface StatusChipProps {
  status: schemas.AppointmentStatus;
}

export function StatusChip({ status }: StatusChipProps): JSX.Element {
  const t = useTranslations('dashboard');
  const { tone, labelKey } = appointmentStatusToChip(status);

  return (
    <span className={`${styles.chip} ${styles[`chip--${tone}`]}`}>
      <span className={styles.dot} aria-hidden="true" />
      {t(labelKey)}
    </span>
  );
}
