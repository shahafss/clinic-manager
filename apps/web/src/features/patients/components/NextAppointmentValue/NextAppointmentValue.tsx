import type { JSX } from 'react';

import { useLocale, useTranslations } from 'next-intl';

import type { schemas } from '@clinic/shared';
import {
  daysFromNowIso,
  formatDateNumeric,
  formatTimeOfDay,
  isoToDate,
  isSameLocalDay,
} from '@clinic/utils/date';
import { nextAppointment } from '@clinic/utils/patient';

import { Skeleton } from '@/components/ui/Skeleton/Skeleton';

import { TreatmentBadge } from '../TreatmentBadge/TreatmentBadge';

interface NextAppointmentValueProps {
  /** `undefined` while the history query is pending. */
  readonly appointments: readonly schemas.AppointmentResponse[] | undefined;
  /** `undefined` while the list is loading. */
  readonly treatmentTypes: readonly schemas.TreatmentTypeResponse[] | undefined;
}

export function NextAppointmentValue({
  appointments,
  treatmentTypes,
}: NextAppointmentValueProps): JSX.Element {
  const t = useTranslations('patients.record.details');
  const locale = useLocale();

  if (appointments === undefined) {
    return (
      <span data-cy="patient-next-appointment" className="flex items-center">
        <Skeleton className="h-[16px] w-[140px]" />
      </span>
    );
  }

  const now = isoToDate(daysFromNowIso(0));
  const next = nextAppointment(appointments, now);
  if (next === null) {
    return <span data-cy="patient-next-appointment">—</span>;
  }

  const time = formatTimeOfDay(next.startsAt, locale);
  const when = t('nextAt', {
    when: isSameLocalDay(next.startsAt, now)
      ? t('today')
      : formatDateNumeric(next.startsAt, locale),
    time,
  });

  return (
    <span
      data-cy="patient-next-appointment"
      className="inline-flex flex-wrap items-center gap-[8px]"
    >
      <span className="tabular-nums">{when}</span>
      <TreatmentBadge treatmentTypeId={next.treatmentTypeId} types={treatmentTypes} />
    </span>
  );
}
