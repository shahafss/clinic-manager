'use client';

import type { schemas } from '@clinic/shared';
import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';
import type { JSX } from 'react';

import { useTreatmentTypeList } from '@/features/calendar/api/useTreatmentTypes';

const AppointmentDetailsModal = dynamic(
  () =>
    import('@/features/appointments/components/AppointmentDetailsModal/AppointmentDetailsModal').then(
      (module) => module.AppointmentDetailsModal,
    ),
  { ssr: false },
);

interface DashboardAppointmentViewProps {
  readonly appointment: schemas.AppointmentResponse;
  readonly onEdit: () => void;
  readonly onClose: () => void;
}

/**
 * The details dialog of one appointment. It alone asks for the treatment types (archived
 * ones included), so the dashboard's first load makes no such request.
 */
export function DashboardAppointmentView({
  appointment,
  onEdit,
  onClose,
}: DashboardAppointmentViewProps): JSX.Element {
  const locale = useLocale();
  const { data: treatmentTypes } = useTreatmentTypeList(true);
  const treatmentType = treatmentTypes?.find((type) => type.id === appointment.treatmentTypeId);

  return (
    <AppointmentDetailsModal
      appointment={appointment}
      locale={locale}
      treatmentTypeName={treatmentType?.name}
      treatmentTypeColor={treatmentType?.colorHex}
      onEdit={onEdit}
      onClose={onClose}
    />
  );
}
