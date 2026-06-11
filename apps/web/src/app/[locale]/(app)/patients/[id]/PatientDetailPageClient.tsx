'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AttachmentList } from '@/features/patients/components/AttachmentList/AttachmentList';
import { AttachmentUploader } from '@/features/patients/components/AttachmentUploader/AttachmentUploader';
import { PatientAppointmentHistory } from '@/features/patients/components/PatientAppointmentHistory/PatientAppointmentHistory';
import { PatientForm } from '@/features/patients/components/PatientForm/PatientForm';
import { PatientProfile } from '@/features/patients/components/PatientProfile/PatientProfile';
import { SoapNoteForm } from '@/features/soap-notes/components/SoapNoteForm/SoapNoteForm';
import { SoapNoteList } from '@/features/soap-notes/components/SoapNoteList/SoapNoteList';
import { Link } from '@/i18n/routing';

interface PatientDetailPageClientProps {
  readonly patientId: string;
  readonly editing: boolean;
}

export function PatientDetailPageClient({
  patientId,
  editing,
}: PatientDetailPageClientProps): JSX.Element {
  const t = useTranslations('patients');
  const [addingUnlinkedNote, setAddingUnlinkedNote] = useState(false);

  return (
    <main className="flex flex-col gap-4 max-w-[48rem] mx-auto p-6">
      <Link href="/patients" className="text-sm font-medium text-terra hover:underline">
        {t('form.back')}
      </Link>
      {editing ? (
        <PatientForm mode="edit" patientId={patientId} />
      ) : (
        <>
          <PatientProfile patientId={patientId} />

          <section className="flex flex-col gap-3" data-testid="attachments-section">
            <h2 className="text-lg font-semibold text-ink">{t('profile.attachments.title')}</h2>
            <AttachmentUploader patientId={patientId} />
            <AttachmentList patientId={patientId} />
          </section>

          <PatientAppointmentHistory patientId={patientId} />

          <section className="flex flex-col gap-3" data-testid="unlinked-notes-section">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">{t('profile.soap.generalNotes')}</h2>
              {!addingUnlinkedNote && (
                <button
                  type="button"
                  className="py-1 px-3 bg-terra text-surface border-0 rounded-sm text-sm cursor-pointer"
                  data-testid="add-unlinked-soap-note"
                  onClick={() => setAddingUnlinkedNote(true)}
                >
                  + {t('profile.soap.addUnlinked')}
                </button>
              )}
            </div>
            {addingUnlinkedNote && (
              <SoapNoteForm patientId={patientId} onDone={() => setAddingUnlinkedNote(false)} />
            )}
            <SoapNoteList patientId={patientId} />
          </section>
        </>
      )}
    </main>
  );
}
