'use client';

import { schemas } from '@clinic/shared';
import { formatDateLong, formatTimeRange, minutesBetween } from '@clinic/utils/date';
import { useTranslations } from 'next-intl';

import { PencilIcon } from '@/components/ui/icons/PencilIcon';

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

  const rowClass =
    'grid grid-cols-[20rem_1fr] gap-3 items-baseline max-[600px]:grid-cols-1 max-[600px]:gap-1';
  const termClass = 'text-sm font-medium text-ink-2 m-0';
  const valueClass = 'flex items-center gap-2 text-base text-ink m-0 break-words';

  return (
    <div
      className="fixed inset-0 bg-black/45 z-modal flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      data-cy="appointment-details-modal"
    >
      <div className="bg-surface rounded-lg shadow-lg w-full max-w-[36rem] max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-ink m-0">{t('details.title')}</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center justify-center bg-transparent border border-line rounded-md cursor-pointer text-ink-2 p-2 transition-[color,background,border-color] duration-fast hover:text-terra hover:bg-surface-3 hover:border-terra focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2"
              onClick={onEdit}
              aria-label={t('details.edit')}
              data-cy="appointment-details-edit"
            >
              <PencilIcon size={18} />
            </button>
            <button
              type="button"
              className="bg-transparent border-none cursor-pointer text-ink-2 text-xl p-1 leading-none hover:text-ink"
              onClick={onClose}
              aria-label={t('modal.close')}
              data-cy="appointment-details-close"
            >
              ×
            </button>
          </div>
        </div>

        <dl className="m-0 flex flex-col gap-3">
          <div className={rowClass}>
            <dt className={termClass}>{t('field.patient')}</dt>
            <dd className={valueClass}>
              {appointment.patientName ?? '—'}
              {appointment.patientId && (
                <Link
                  href={`/patients/${appointment.patientId}`}
                  data-testid="appointment-patient-link"
                  onClick={onClose}
                >
                  <ExternalLinkIcon size={16} />
                </Link>
              )}
            </dd>
          </div>

          <div className={rowClass}>
            <dt className={termClass}>{t('field.treatmentType')}</dt>
            <dd className={valueClass}>
              {treatmentTypeColor && (
                <span
                  className="w-[1rem] h-[1rem] rounded-full flex-shrink-0"
                  style={{ backgroundColor: treatmentTypeColor }}
                  aria-hidden="true"
                />
              )}
              {treatmentTypeName ?? '—'}
            </dd>
          </div>

          <div className={rowClass}>
            <dt className={termClass}>{t('field.startsAt')}</dt>
            <dd className={valueClass}>{formatDateLong(appointment.startsAt, locale)}</dd>
          </div>

          <div className={rowClass}>
            <dt className={termClass}>{t('details.time')}</dt>
            <dd className={valueClass}>
              {formatTimeRange(appointment.startsAt, appointment.endsAt, locale)}
            </dd>
          </div>

          <div className={rowClass}>
            <dt className={termClass}>{t('details.duration')}</dt>
            <dd className={valueClass}>{t('details.durationValue', { minutes: durationMin })}</dd>
          </div>

          <div className={rowClass}>
            <dt className={termClass}>{t('field.status')}</dt>
            <dd className={valueClass}>
              <span
                className="text-sm text-ink-2 border border-line rounded-sm py-1 px-2"
                data-status={appointment.status}
              >
                {t(`status.${appointment.status}`)}
              </span>
            </dd>
          </div>

          <div className={rowClass}>
            <dt className={termClass}>{t('field.notes')}</dt>
            <dd className={valueClass}>
              {appointment.notes ? (
                appointment.notes
              ) : (
                <span className="text-ink-2">{t('details.noNotes')}</span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
