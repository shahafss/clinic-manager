'use client';

import { useTranslations } from 'next-intl';

import { useDeletePatient, usePatient } from '@/features/patients/api/usePatients';
import { Link, useRouter } from '@/i18n/routing';

const BTN_BASE = 'py-2 px-4 font-[inherit] text-sm font-semibold rounded-md border cursor-pointer';

/** Read-only patient profile with personal details and an appointment-history slot. */
export function PatientProfile({ patientId }: { patientId: string }): JSX.Element {
  const router = useRouter();
  const t = useTranslations('patients.profile');
  const { data: patient, isPending, isError } = usePatient(patientId);
  const deletePatient = useDeletePatient();

  if (isPending) return <p className="p-6 text-ink-2">{t('loading')}</p>;
  if (isError || !patient) return <p className="p-6 text-ink-2">{t('notFound')}</p>;

  async function handleDelete(): Promise<void> {
    const confirmed = window.confirm(t('deleteConfirm'));
    if (!confirmed) return;
    await deletePatient.mutateAsync(patientId);
    router.push('/patients');
  }

  return (
    <article
      className="flex flex-col gap-6 p-6 bg-surface border border-line rounded-lg shadow-sm"
      data-cy="patient-profile"
    >
      <header className="flex items-center justify-between gap-4">
        <h1 className="m-0 text-2xl font-bold text-ink">{patient.fullName}</h1>
        <div className="flex gap-2">
          <Link
            href={`/patients/${patient.id}?edit=1`}
            className={`${BTN_BASE} border-line text-ink bg-surface-2 hover:bg-surface-3`}
            data-cy="edit-patient"
          >
            {t('edit')}
          </Link>
          <button
            type="button"
            className={`${BTN_BASE} border-transparent text-surface bg-status-alert enabled:hover:bg-terra-700 disabled:opacity-60 disabled:cursor-not-allowed`}
            onClick={handleDelete}
            disabled={deletePatient.isPending}
            data-cy="delete-patient"
          >
            {t('delete')}
          </button>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-4 m-0">
        <div className="flex flex-col gap-1">
          <dt className="text-sm font-semibold text-ink-2 uppercase tracking-wide">
            {t('details.phone')}
          </dt>
          <dd className="m-0 text-base text-ink">{patient.phoneE164}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm font-semibold text-ink-2 uppercase tracking-wide">
            {t('details.email')}
          </dt>
          <dd className="m-0 text-base text-ink">{patient.email ?? '—'}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm font-semibold text-ink-2 uppercase tracking-wide">
            {t('details.mainComplaint')}
          </dt>
          <dd className="m-0 text-base text-ink">{patient.mainComplaint ?? '—'}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm font-semibold text-ink-2 uppercase tracking-wide">
            {t('details.notes')}
          </dt>
          <dd className="m-0 text-base text-ink">{patient.notes ?? '—'}</dd>
        </div>
      </dl>
    </article>
  );
}
