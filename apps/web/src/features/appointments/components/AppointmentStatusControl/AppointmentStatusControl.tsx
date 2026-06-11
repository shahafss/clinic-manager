'use client';

import { schemas } from '@clinic/shared';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';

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
    <div
      className="flex items-center flex-wrap gap-2 p-3 bg-surface-2 border border-line rounded-md mb-4"
      data-cy="appointment-status-control"
    >
      <span className="text-sm font-medium text-ink-2">{t('field.status')}</span>
      <div className="flex flex-wrap gap-2">
        {schemas.appointmentStatusSchema.options.map((status) => {
          const isCurrent = status === currentStatus;
          return (
            <button
              key={status}
              type="button"
              className={clsx(
                'py-1 px-3 text-sm border rounded-md transition-colors duration-fast',
                isCurrent
                  ? 'text-surface bg-terra border-terra font-semibold cursor-default'
                  : 'text-terra-700 bg-transparent border-terra cursor-pointer enabled:hover:bg-surface-3',
              )}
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
