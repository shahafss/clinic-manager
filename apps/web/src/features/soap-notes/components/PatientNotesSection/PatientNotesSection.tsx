'use client';

import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import type { schemas } from '@clinic/shared';
import { noteListItems } from '@clinic/utils/patient';

import { Badge } from '@/components/ui/Badge/Badge';
import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import { PatientSection } from '@/features/patients/components/PatientSection/PatientSection';
import { patientSectionDomId } from '@/features/patients/lib/patientSections';

import { useSoapNoteList } from '../../api/useSoapNotes';
import { SoapNoteForm } from '../SoapNoteForm/SoapNoteForm';
import { SoapNoteItem } from '../SoapNoteItem/SoapNoteItem';

interface PatientNotesSectionProps {
  readonly patientId: string;
  /** `undefined` while the history query is pending. */
  readonly appointments: readonly schemas.AppointmentResponse[] | undefined;
  readonly treatmentTypes: readonly schemas.TreatmentTypeResponse[] | undefined;
  /** The new-note form is open (shared with the header's quick action). */
  readonly formOpen: boolean;
  readonly onFormOpenChange: (open: boolean) => void;
}

export function PatientNotesSection({
  patientId,
  appointments,
  treatmentTypes,
  formOpen,
  onFormOpenChange,
}: PatientNotesSectionProps): JSX.Element {
  const t = useTranslations('patients.profile.soap');

  const { data: notes, isPending, isError } = useSoapNoteList(patientId);

  const loading = isPending || appointments === undefined;
  const items = noteListItems(notes ?? [], appointments ?? []);

  return (
    <PatientSection
      id={patientSectionDomId('notes')}
      title={t('standaloneTitle')}
      data-testid="unlinked-notes-section"
      badge={
        notes ? (
          <Badge tone="neutral" size="sm">
            {notes.length}
          </Badge>
        ) : null
      }
      actions={
        formOpen ? null : (
          <Button onClick={() => onFormOpenChange(true)} data-testid="add-unlinked-soap-note">
            <Icon name="plus" size={16} />
            {t('newNoteShort')}
          </Button>
        )
      }
    >
      {formOpen && (
        <div className="mb-[12px]">
          <SoapNoteForm
            patientId={patientId}
            onDone={() => onFormOpenChange(false)}
            autoFocusFirst
          />
        </div>
      )}

      <div className="flex max-h-[256px] flex-col overflow-y-auto pe-[4px] [scrollbar-width:thin]">
        {loading && !isError && <p className="m-0 text-[14px] text-pc-quiet">{t('loading')}</p>}
        {isError && <p className="m-0 text-[14px] text-pc-err">{t('loadError')}</p>}
        {!loading && !isError && items.length === 0 && (
          <p className="m-0 text-[14px] text-pc-quiet">{t('empty')}</p>
        )}
        {!loading &&
          items.map((item) => (
            <SoapNoteItem
              key={item.note.id}
              note={item.note}
              patientId={patientId}
              date={item.date}
              appointment={item.appointment}
              treatmentTypes={treatmentTypes}
            />
          ))}
      </div>
    </PatientSection>
  );
}
