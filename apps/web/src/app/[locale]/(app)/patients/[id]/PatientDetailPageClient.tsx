'use client';
import { useTranslations } from 'next-intl';

import { ChevronRightIcon } from '@/components/ui/icons/ChevronRightIcon';
import { DocumentsCard } from '@/features/patients/components/DocumentsCard/DocumentsCard';
import { PatientAppointmentHistory } from '@/features/patients/components/PatientAppointmentHistory/PatientAppointmentHistory';
import { PatientProfile } from '@/features/patients/components/PatientProfile/PatientProfile';
import { usePatient } from '@/features/patients/api/usePatients';
import { StandaloneNotesCard } from '@/features/soap-notes/components/StandaloneNotesCard/StandaloneNotesCard';
import { Link } from '@/i18n/routing';

import type { JSX } from 'react';

interface PatientDetailPageClientProps {
  readonly patientId: string;
}

export function PatientDetailPageClient({ patientId }: PatientDetailPageClientProps): JSX.Element {
  const tPatients = useTranslations('patients');
  const { data: patient } = usePatient(patientId);

  return (
    <main className="flex flex-col gap-6 max-w-[48rem] mx-auto py-8 px-4">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5" aria-label="Breadcrumb">
        <Link
          href="/patients"
          className="text-sm text-ink-3 no-underline hover:text-terra transition-colors"
        >
          {tPatients('list.title')}
        </Link>
        <ChevronRightIcon size={14} className="text-ink-3 shrink-0" />
        <span className="text-sm text-ink font-medium">{patient?.fullName ?? '…'}</span>
      </nav>

      {/* Cards */}
      <PatientProfile patientId={patientId} />
      <DocumentsCard patientId={patientId} />
      <PatientAppointmentHistory patientId={patientId} />
      <StandaloneNotesCard patientId={patientId} />
    </main>
  );
}
