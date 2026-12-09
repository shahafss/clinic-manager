'use client';

import { schemas } from '@clinic/shared';
import { formatDateLong, formatTimeRange, minutesBetween } from '@clinic/utils/date';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { useId, useState, type JSX } from 'react';

import { Button } from '@/components/ui/Button/Button';
import { ButtonLink } from '@/components/ui/ButtonLink/ButtonLink';
import { Dialog } from '@/components/ui/Dialog/Dialog';
import { Icon } from '@/components/ui/Icon/Icon';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { useApplyAppointmentStatus } from '@/features/appointments/api/useAppointments';
import { useIsMobile } from '@/features/calendar/hooks/useIsMobile';

import { AppointmentStatusControl } from '../AppointmentStatusControl/AppointmentStatusControl';
import { PatientInitials } from '../PatientInitials/PatientInitials';

// Phone footer buttons share the row; a long label wraps instead of spilling out.
const WRAPPING_PHONE_BUTTON =
  '!h-auto min-h-[44px] min-w-0 flex-1 basis-0 !whitespace-normal py-[8px] text-center';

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
}: AppointmentDetailsModalProps): JSX.Element {
  const t = useTranslations('appointments');
  const titleId = useId();
  const isMobile = useIsMobile();
  const applyStatus = useApplyAppointmentStatus();
  const [displayStatus, setDisplayStatus] = useState<schemas.AppointmentStatus>(appointment.status);
  const [statusFailed, setStatusFailed] = useState(false);

  const durationMin = minutesBetween(appointment.startsAt, appointment.endsAt);
  const patientName = appointment.patientName ?? '—';

  function handleStatusChange(status: schemas.AppointmentStatus): void {
    const previous = displayStatus;
    setStatusFailed(false);
    setDisplayStatus(status);
    applyStatus.mutate(
      { id: appointment.id, status },
      {
        onError: () => {
          setDisplayStatus(previous);
          setStatusFailed(true);
        },
      },
    );
  }

  return (
    <Dialog
      variant={isMobile ? 'sheet' : 'center'}
      width="sm"
      closeOnBackdrop
      labelledBy={titleId}
      onClose={onClose}
      data-cy="appointment-details-modal"
    >
      <header
        className={clsx(
          'flex shrink-0 items-center gap-[12px]',
          isMobile ? 'px-[16px] pt-[14px]' : 'px-[22px] pt-[18px]',
        )}
      >
        <PatientInitials
          name={patientName}
          colorHex={treatmentTypeColor}
          size={isMobile ? 'lg' : 'md'}
        />
        <div className="min-w-0">
          <h2 id={titleId} className="m-0 break-words text-[18px] font-semibold text-pc-plum">
            <bdi>{patientName}</bdi>
          </h2>
          <p className="m-0 text-[13.5px] text-pc-quiet">
            <bdi>{treatmentTypeName ?? '—'}</bdi> ·{' '}
            {t('details.durationValue', { minutes: durationMin })}
          </p>
        </div>
        <Button
          variant="quiet"
          iconOnly
          className={clsx('ms-auto shrink-0', !isMobile && '!h-[34px] !w-[34px]')}
          onClick={onClose}
          aria-label={t('modal.close')}
          data-cy="appointment-details-close"
        >
          <Icon name="x" size={20} />
        </Button>
      </header>

      <div
        className={clsx(
          'grid gap-[14px] overflow-y-auto font-pc',
          isMobile ? 'px-[16px] pb-[14px] pt-[14px]' : 'px-[22px] pb-[20px] pt-[16px]',
        )}
      >
        <dl className="m-0 grid grid-cols-[80px_1fr] gap-x-[12px] gap-y-[8px] sm:grid-cols-[110px_1fr]">
          <dt className="text-[13.5px] text-pc-quiet">{t('field.date')}</dt>
          <dd className="m-0 break-words text-[14.5px] text-pc-body">
            {formatDateLong(appointment.startsAt, locale)}
          </dd>
          <dt className="text-[13.5px] text-pc-quiet">{t('details.time')}</dt>
          <dd className="m-0 text-[14.5px] text-pc-body">
            <span dir="ltr" className="tabular-nums">
              {formatTimeRange(appointment.startsAt, appointment.endsAt, locale)}
            </span>
          </dd>
          <dt className="text-[13.5px] text-pc-quiet">{t('field.notes')}</dt>
          <dd className="m-0 break-words text-[14.5px] text-pc-body">
            {appointment.notes ? (
              appointment.notes
            ) : (
              <span className="text-pc-quiet">{t('details.noNotes')}</span>
            )}
          </dd>
        </dl>

        <div className="flex flex-col gap-[6px]">
          <span className="text-[13.5px] font-medium text-pc-plum">{t('field.status')}</span>
          <AppointmentStatusControl
            currentStatus={displayStatus}
            layout={isMobile ? 'chips' : 'segmented'}
            onTransition={handleStatusChange}
          />
        </div>

        {statusFailed ? (
          <InlineMessage kind="error" data-cy="appointment-save-error">
            {t('errors.saveFailed')}
          </InlineMessage>
        ) : null}
      </div>

      <footer
        className={clsx(
          'flex shrink-0 gap-[10px]',
          isMobile
            ? 'items-stretch px-[16px] pb-[20px]'
            : 'items-center border-0 border-t border-solid border-pc-hair px-[22px] py-[14px]',
        )}
      >
        {appointment.patientId ? (
          <ButtonLink
            variant={isMobile ? 'secondary' : 'quiet'}
            className={isMobile ? WRAPPING_PHONE_BUTTON : undefined}
            href={`/patients/${appointment.patientId}`}
            data-testid="appointment-patient-link"
            onClick={onClose}
          >
            <Icon name="out" size={16} />
            {t('modal.viewPatientProfile')}
          </ButtonLink>
        ) : null}
        <Button
          variant="secondary"
          className={isMobile ? WRAPPING_PHONE_BUTTON : 'ms-auto'}
          onClick={onEdit}
          data-cy="appointment-details-edit"
        >
          <Icon name="pencil" size={16} />
          {t('details.edit')}
        </Button>
      </footer>
    </Dialog>
  );
}
