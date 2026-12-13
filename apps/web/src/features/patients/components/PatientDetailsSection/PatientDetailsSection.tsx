import { Fragment, type JSX, type ReactNode } from 'react';

import { useLocale, useTranslations } from 'next-intl';

import type { schemas } from '@clinic/shared';
import { computeAge, formatIsoDateNumeric } from '@clinic/utils/date';

import { patientSectionDomId } from '../../lib/patientSections';
import { PatientDetailsEditForm } from '../PatientDetailsEditForm/PatientDetailsEditForm';
import { NextAppointmentValue } from '../NextAppointmentValue/NextAppointmentValue';
import { PatientSection } from '../PatientSection/PatientSection';

interface PatientDetailsSectionProps {
  readonly patient: schemas.PatientResponse;
  /** `undefined` while the history query is pending. */
  readonly appointments: readonly schemas.AppointmentResponse[] | undefined;
  readonly treatmentTypes: readonly schemas.TreatmentTypeResponse[] | undefined;
  /** Edit mode replaces the list with the edit form. */
  readonly editing: boolean;
  /** Called after a save and on Cancel. */
  readonly onEditDone: () => void;
}

const EMPTY = '—';

export function PatientDetailsSection({
  patient,
  appointments,
  treatmentTypes,
  editing,
  onEditDone,
}: PatientDetailsSectionProps): JSX.Element {
  const t = useTranslations('patients');
  const locale = useLocale();

  const dateOfBirth = patient.dateOfBirth
    ? t('record.details.dobWithAge', {
        date: formatIsoDateNumeric(patient.dateOfBirth, locale),
        age: computeAge(patient.dateOfBirth),
      })
    : null;

  // Focus returns to the section title when the form closes (the form's fields are removed).
  const handleEditDone = (): void => {
    document.getElementById(`${patientSectionDomId('summary')}-title`)?.focus();
    onEditDone();
  };

  const rows: readonly { readonly label: string; readonly value: ReactNode }[] = [
    { label: t('profile.details.phone'), value: <bdi dir="ltr">{patient.phoneE164}</bdi> },
    {
      label: t('profile.details.email'),
      value: patient.email ? <bdi dir="ltr">{patient.email}</bdi> : EMPTY,
    },
    {
      label: t('profile.details.dateOfBirth'),
      value: <span className="tabular-nums">{dateOfBirth ?? EMPTY}</span>,
    },
    { label: t('record.details.reason'), value: patient.mainComplaint || EMPTY },
    {
      label: t('record.details.next'),
      value: <NextAppointmentValue appointments={appointments} treatmentTypes={treatmentTypes} />,
    },
    {
      label: t('profile.details.notes'),
      value: <span className="whitespace-pre-wrap">{patient.notes || EMPTY}</span>,
    },
  ];

  return (
    <PatientSection id={patientSectionDomId('summary')} title={t('record.details.title')}>
      {editing ? (
        <PatientDetailsEditForm patient={patient} onDone={handleEditDone} />
      ) : (
        <dl className="m-0 grid grid-cols-[150px_1fr] gap-x-[16px] gap-y-[9px] text-[14.5px] max-[640px]:grid-cols-[108px_1fr]">
          {rows.map((row) => (
            <Fragment key={row.label}>
              <dt className="m-0 text-pc-quiet">{row.label}</dt>
              <dd className="m-0 min-w-0 text-pc-plum [overflow-wrap:anywhere]">{row.value}</dd>
            </Fragment>
          ))}
        </dl>
      )}
    </PatientSection>
  );
}
