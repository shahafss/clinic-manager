'use client';

import { schemas } from '@clinic/shared';
import { formatDateLong, formatTimeRange, minutesBetween } from '@clinic/utils/date';
import { useTranslations } from 'next-intl';

import { PencilIcon } from '@/components/ui/icons/PencilIcon';

import styles from './AppointmentDetailsModal.module.css';
import { ExternalLinkIcon } from '@/components/ui/icons/ExternalLinkIcon';
import Link from 'next/link';

export interface AppointmentDetailsModalProps {
  appointment: schemas.AppointmentResponse;
  treatmentTypeName?: string | undefined;
  treatmentTypeColor?: string | undefined;
  locale: string;
  onEdit: () => void;
  onClose: () => void;
}

export function AppointmentDetailsModal({
  appointment,
  treatmentTypeName,
  treatmentTypeColor,
  locale,
  onEdit,
  onClose,
}: AppointmentDetailsModalProps) {
  const t = useTranslations('appointments');
  const durationMin = minutesBetween(appointment.startsAt, appointment.endsAt);

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      data-cy="appointment-details-modal"
    >
      <div className={styles.surface}>
        <div className={styles.header}>
          <h2 className={styles.title}>{t('details.title')}</h2>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.editBtn}
              onClick={onEdit}
              aria-label={t('details.edit')}
              data-cy="appointment-details-edit"
            >
              <PencilIcon size={18} />
            </button>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label={t('modal.close')}
              data-cy="appointment-details-close"
            >
              ×
            </button>
          </div>
        </div>

        <dl className={styles.list}>
          <div className={styles.row}>
            <dt className={styles.term}>{t('field.patient')}</dt>
            <dd className={styles.value}>
              {appointment.patientName ?? '—'}
              {appointment.patientId && (
                <Link
                  href={`/patients/${appointment.patientId}`}
                  className={styles.patientLink}
                  data-testid="appointment-patient-link"
                  onClick={onClose}
                >
                  <ExternalLinkIcon size={16} />
                </Link>
              )}
            </dd>
          </div>

          <div className={styles.row}>
            <dt className={styles.term}>{t('field.treatmentType')}</dt>
            <dd className={styles.value}>
              {treatmentTypeColor && (
                <span
                  className={styles.swatch}
                  style={{ backgroundColor: treatmentTypeColor }}
                  aria-hidden="true"
                />
              )}
              {treatmentTypeName ?? '—'}
            </dd>
          </div>

          <div className={styles.row}>
            <dt className={styles.term}>{t('field.startsAt')}</dt>
            <dd className={styles.value}>{formatDateLong(appointment.startsAt, locale)}</dd>
          </div>

          <div className={styles.row}>
            <dt className={styles.term}>{t('details.time')}</dt>
            <dd className={styles.value}>
              {formatTimeRange(appointment.startsAt, appointment.endsAt, locale)}
            </dd>
          </div>

          <div className={styles.row}>
            <dt className={styles.term}>{t('details.duration')}</dt>
            <dd className={styles.value}>{t('details.durationValue', { minutes: durationMin })}</dd>
          </div>

          <div className={styles.row}>
            <dt className={styles.term}>{t('field.status')}</dt>
            <dd className={styles.value}>
              <span className={styles.statusBadge} data-status={appointment.status}>
                {t(`status.${appointment.status}`)}
              </span>
            </dd>
          </div>

          <div className={styles.row}>
            <dt className={styles.term}>{t('field.notes')}</dt>
            <dd className={styles.value}>
              {appointment.notes ? (
                appointment.notes
              ) : (
                <span className={styles.muted}>{t('details.noNotes')}</span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
