'use client';

import { nowDatetimeLocalValue } from '@clinic/utils/date';
import { sectionFromHash } from '@clinic/utils/patient';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useEffect, useState, type JSX } from 'react';

import { Breadcrumb } from '@/components/ui/Breadcrumb/Breadcrumb';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog';
import { Panel } from '@/components/ui/Panel/Panel';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import {
  useAppointmentList,
  useCreateAppointment,
} from '@/features/appointments/api/useAppointments';
import type { AppointmentModalProps } from '@/features/appointments/components/AppointmentModal/AppointmentModal';
import { useTreatmentTypeList } from '@/features/calendar/api/useTreatmentTypes';
import {
  useDeletePatient,
  usePatient,
  usePatientAttachments,
} from '@/features/patients/api/usePatients';
import { DocumentsSection } from '@/features/patients/components/DocumentsSection/DocumentsSection';
import { PatientAppointmentHistory } from '@/features/patients/components/PatientAppointmentHistory/PatientAppointmentHistory';
import { PatientDetailsSection } from '@/features/patients/components/PatientDetailsSection/PatientDetailsSection';
import { PatientRecordHeader } from '@/features/patients/components/PatientRecordHeader/PatientRecordHeader';
import { PatientSectionNav } from '@/features/patients/components/PatientSectionNav/PatientSectionNav';
import { PatientSoonSection } from '@/features/patients/components/PatientSoonSection/PatientSoonSection';
import { useSectionSpy } from '@/features/patients/hooks/useSectionSpy';
import {
  APPOINTMENT_HISTORY_FROM,
  APPOINTMENT_HISTORY_TO,
} from '@/features/patients/lib/appointmentHistoryWindow';
import {
  PATIENT_DIAGNOSIS_DOM_ID,
  PATIENT_POINTS_DOM_ID,
  PATIENT_SECTIONS,
  PATIENT_SERIES_DOM_ID,
  patientSectionDomId,
} from '@/features/patients/lib/patientSections';
import { useSoapNoteList } from '@/features/soap-notes/api/useSoapNotes';
import { PatientNotesSection } from '@/features/soap-notes/components/PatientNotesSection/PatientNotesSection';
import { useRouter } from '@/i18n/routing';

interface PatientDetailPageClientProps {
  readonly patientId: string;
}

const AppointmentModal = dynamic(
  () =>
    import('@/features/appointments/components/AppointmentModal/AppointmentModal').then(
      (module) => module.AppointmentModal,
    ),
  { ssr: false },
);

const SECTION_IDS = PATIENT_SECTIONS.map((section) => section.id);

const PAGE_CLASSES =
  'pc-ui min-h-[var(--page-height)] bg-pc-ground pb-[28px] font-pc min-[641px]:px-[24px] min-[641px]:pb-[56px] min-[641px]:pt-[28px] min-[1024px]:px-[40px]';
const BREADCRUMB_CLASSES = 'mb-[16px] max-[640px]:px-[16px] max-[640px]:pb-0 max-[640px]:pt-[18px]';

export function PatientDetailPageClient({ patientId }: PatientDetailPageClientProps): JSX.Element {
  const t = useTranslations('patients');
  const tCommon = useTranslations('common');
  const router = useRouter();

  const { data: patient, isPending, isError } = usePatient(patientId);
  const { data: appointmentData, isPending: appointmentsPending } = useAppointmentList({
    from: APPOINTMENT_HISTORY_FROM,
    to: APPOINTMENT_HISTORY_TO,
    patientId,
  });
  const appointments = appointmentsPending ? undefined : (appointmentData ?? []);
  const { data: treatmentTypes } = useTreatmentTypeList(true);
  const { data: notes } = useSoapNoteList(patientId);
  const { data: attachments } = usePatientAttachments(patientId);
  const createAppointment = useCreateAppointment();
  const deletePatient = useDeletePatient();

  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [newNoteOpen, setNewNoteOpen] = useState(false);
  const [newAppointmentStart, setNewAppointmentStart] = useState<string | null>(null);

  const { current, jumpTo } = useSectionSpy(SECTION_IDS, Boolean(patient));

  // Opened with a section in the address (the dashboard's "add summary"): jump there once the
  // patient and the appointments have loaded, when the sections have their final heights.
  const loaded = patient !== undefined && appointments !== undefined;
  useEffect(() => {
    if (!loaded) return;
    const sectionId = sectionFromHash(
      window.location.hash,
      PATIENT_SECTIONS.map((section) => ({
        id: section.id,
        domId: patientSectionDomId(section.id),
      })),
    );
    if (sectionId !== null) jumpTo(sectionId);
  }, [loaded, jumpTo]);

  if (isPending) {
    return (
      <main className={PAGE_CLASSES}>
        <div className="mx-auto max-w-[1280px]">
          <h1 className="sr-only">{t('record.tabTitle')}</h1>
          <div className={BREADCRUMB_CLASSES}>
            <Breadcrumb
              label={t('breadcrumb')}
              items={[
                { label: t('list.title'), href: '/patients' },
                { label: '', loading: true },
              ]}
            />
          </div>
          <div className="mb-[22px] flex items-center gap-[16px] max-[640px]:px-[16px]">
            <Skeleton
              shape="square"
              className="h-[64px] w-[64px] shrink-0 max-[640px]:h-[52px] max-[640px]:w-[52px]"
            />
            <div className="flex flex-col gap-[8px]">
              <Skeleton className="h-[24px] w-[220px]" />
              <Skeleton className="h-[14px] w-[160px]" />
            </div>
          </div>
          <div aria-busy="true" className="flex flex-col gap-[18px] max-[640px]:px-[16px]">
            {[0, 1, 2].map((index) => (
              <Panel key={index} className="p-[18px]">
                <Skeleton className="mb-[14px] h-[18px] w-[140px]" />
                <Skeleton className="mb-[10px] h-[14px] w-full" />
                <Skeleton className="h-[14px] w-[60%]" />
              </Panel>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if ((isError && !deletePatient.isPending && !deletePatient.isSuccess) || !patient) {
    return (
      <main className={PAGE_CLASSES}>
        <div className="mx-auto max-w-[1280px]">
          <div className={BREADCRUMB_CLASSES}>
            <Breadcrumb
              label={t('breadcrumb')}
              items={[{ label: t('list.title'), href: '/patients' }]}
            />
          </div>
          <Panel className="p-[32px] text-center max-[640px]:mx-[16px]">
            <h1 className="m-0 text-[16px] font-medium text-pc-quiet">{t('profile.notFound')}</h1>
          </Panel>
        </div>
      </main>
    );
  }

  const handleCreateAppointment: AppointmentModalProps['onSubmit'] = async (values) => {
    await createAppointment.mutateAsync(values);
    setNewAppointmentStart(null);
  };

  const handleDelete = async (): Promise<void> => {
    setDeleteError(null);
    try {
      await deletePatient.mutateAsync(patientId);
      router.push('/patients');
    } catch {
      setDeleteError(t('record.deleteError'));
    }
  };

  const closeDeleteDialog = (): void => {
    setDeleteOpen(false);
    setDeleteError(null);
  };

  const handleQuickNote = (): void => {
    setNewNoteOpen(true);
    jumpTo('notes');
  };

  return (
    <main className={PAGE_CLASSES}>
      <div data-cy="patient-profile" className="mx-auto max-w-[1280px]">
        <div className={BREADCRUMB_CLASSES}>
          <Breadcrumb
            label={t('breadcrumb')}
            items={[{ label: t('list.title'), href: '/patients' }, { label: patient.fullName }]}
          />
        </div>
        <PatientRecordHeader
          patient={patient}
          editing={editing}
          onQuickNote={handleQuickNote}
          onQuickAppointment={() => setNewAppointmentStart(nowDatetimeLocalValue())}
          onEdit={() => setEditing(true)}
          onDelete={() => setDeleteOpen(true)}
        />
        <div className="grid grid-cols-[200px_1fr] items-start gap-[28px] max-[640px]:grid-cols-1 max-[640px]:gap-0">
          <PatientSectionNav
            current={current}
            counts={{
              appointments: appointments?.length,
              notes: notes?.length,
              documents: attachments?.length,
            }}
            onJump={jumpTo}
          />
          <div className="flex min-w-0 flex-col gap-[18px] max-[640px]:px-[16px] max-[640px]:pt-[14px]">
            <PatientDetailsSection
              patient={patient}
              appointments={appointments}
              treatmentTypes={treatmentTypes}
              editing={editing}
              onEditDone={() => setEditing(false)}
            />
            <div className="grid grid-cols-2 gap-[18px] max-[1023px]:grid-cols-1">
              <PatientSoonSection id={PATIENT_POINTS_DOM_ID} messageKey="points" icon="pulse" />
              <PatientSoonSection id={PATIENT_DIAGNOSIS_DOM_ID} messageKey="diagnosis" icon="eye" />
            </div>
            <PatientSoonSection id={PATIENT_SERIES_DOM_ID} messageKey="series" icon="refresh" />
            <PatientAppointmentHistory patientId={patientId} treatmentTypes={treatmentTypes} />
            <PatientNotesSection
              patientId={patientId}
              appointments={appointments}
              treatmentTypes={treatmentTypes}
              formOpen={newNoteOpen}
              onFormOpenChange={setNewNoteOpen}
            />
            <PatientSoonSection id={patientSectionDomId('herbs')} messageKey="herbs" icon="leaf" />
            <DocumentsSection patientId={patientId} />
            <PatientSoonSection
              id={patientSectionDomId('receipts')}
              messageKey="receipts"
              icon="receipt"
            />
          </div>
        </div>
      </div>
      {deleteOpen && (
        <ConfirmDialog
          title={t('record.deleteTitle')}
          body={t('profile.deleteConfirm')}
          confirmLabel={tCommon('confirm')}
          cancelLabel={tCommon('cancel')}
          onConfirm={handleDelete}
          onClose={closeDeleteDialog}
          {...(deleteError ? { error: deleteError } : {})}
          confirmAttrs={{ 'data-cy': 'confirm-delete-patient' }}
        />
      )}
      {newAppointmentStart !== null && (
        <AppointmentModal
          mode="create"
          initialPatientId={patient.id}
          initialStartsAt={newAppointmentStart}
          onSubmit={handleCreateAppointment}
          onClose={() => setNewAppointmentStart(null)}
        />
      )}
    </main>
  );
}
