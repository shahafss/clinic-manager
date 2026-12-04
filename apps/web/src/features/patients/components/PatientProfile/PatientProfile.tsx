'use client';

import { schemas } from '@clinic/shared';
import { fullNameInitials } from '@clinic/utils/dashboard';
import { formatDobWithAge, isoToLocalDate } from '@clinic/utils/date';
import { useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { PencilIcon } from '@/components/ui/icons/PencilIcon';
import { TrashIcon } from '@/components/ui/icons/TrashIcon';
import {
  useDeletePatient,
  usePatient,
  useUpdatePatient,
} from '@/features/patients/api/usePatients';
import { useRouter } from '@/i18n/routing';

import { GhostButton } from '../_shared/GhostButton';
import { Kicker } from '../_shared/Kicker';

const INPUT_CLASS =
  'w-full py-2 px-3 border border-line rounded-sm text-sm font-[inherit] text-ink bg-surface focus:outline-none focus:border-terra';
const TEXTAREA_CLASS = `${INPUT_CLASS} resize-y`;

export function PatientProfile({ patientId }: { patientId: string }): JSX.Element {
  const t = useTranslations('patients.profile');
  const tForm = useTranslations('patients.form');
  const tCommon = useTranslations('common');
  const router = useRouter();

  const { data: patient, isPending, isError } = usePatient(patientId);
  const updatePatient = useUpdatePatient(patientId);
  const deletePatient = useDeletePatient();

  const [edit, setEdit] = useState(false);
  const [del, setDel] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [form, setForm] = useState<schemas.UpdatePatientInput>({});

  if (isPending) return <p className="p-6 text-ink-2 text-sm">{t('loading')}</p>;
  if (isError || !patient) return <p className="p-6 text-ink-2 text-sm">{t('notFound')}</p>;

  const avatarInitials = fullNameInitials(patient.fullName);
  const sinceDate = isoToLocalDate(patient.createdAt);
  const dobFormatted = formatDobWithAge(patient.dateOfBirth);

  function enterEdit(): void {
    if (!patient) return;
    setForm({
      fullName: patient.fullName,
      phone: patient.phoneE164,
      email: patient.email ?? '',
      dateOfBirth: patient.dateOfBirth ?? '',
      mainComplaint: patient.mainComplaint ?? '',
      notes: patient.notes ?? '',
    });
    setSaveError(null);
    setEdit(true);
  }

  function setField(key: keyof schemas.UpdatePatientInput, value: string): void {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(): Promise<void> {
    setSaveError(null);
    const payload: schemas.UpdatePatientInput = { ...form };
    if (!payload.dateOfBirth) delete payload.dateOfBirth;
    if (!payload.email) delete payload.email;
    try {
      await updatePatient.mutateAsync(payload);
      setEdit(false);
    } catch {
      setSaveError(tForm('errors.generic'));
    }
  }

  async function handleDelete(): Promise<void> {
    try {
      await deletePatient.mutateAsync(patientId);
      router.push('/patients');
    } catch {
      // error already shown by the mutation state if needed; navigate fails silently
    }
  }

  return (
    <article
      className="flex flex-col gap-5 p-6 bg-surface border border-line rounded-lg shadow-sm"
      data-cy="patient-profile"
    >
      {/* Avatar + name row */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className="rounded-full bg-terra text-surface flex items-center justify-center shrink-0 font-bold text-lg select-none"
            style={{ width: 52, height: 52 }}
            aria-hidden="true"
          >
            {avatarInitials}
          </div>
          <div>
            <h1 className="m-0 font-display text-xl font-bold text-ink tracking-tight">
              {patient.fullName}
            </h1>
            <p className="text-xs text-ink-3 m-0 mt-0.5">
              {t('details.patientSince')} {sinceDate}
            </p>
          </div>
        </div>
        {!edit && !del && (
          <div className="flex gap-0.5 shrink-0">
            <GhostButton icon={<PencilIcon size={14} />} onClick={enterEdit} data-cy="edit-patient">
              {t('edit')}
            </GhostButton>
            <GhostButton
              icon={<TrashIcon size={14} />}
              onClick={() => setDel(true)}
              data-cy="delete-patient"
            >
              {t('delete')}
            </GhostButton>
          </div>
        )}
      </div>

      {/* Delete confirm banner */}
      {del && (
        <div className="flex items-center justify-between gap-3 bg-terra-soft border border-terra-soft rounded-md py-3 px-4">
          <p className="text-sm text-terra-700 m-0 font-medium">{t('deleteConfirm')}</p>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              className="py-1.5 px-3 bg-terra text-surface border-none rounded-sm text-sm font-semibold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              onClick={() => void handleDelete()}
              disabled={deletePatient.isPending}
              data-cy="confirm-delete-patient"
            >
              {tCommon('confirm')}
            </button>
            <button
              type="button"
              className="py-1.5 px-3 bg-transparent text-ink-2 border border-line rounded-sm text-sm cursor-pointer"
              onClick={() => setDel(false)}
            >
              {tCommon('cancel')}
            </button>
          </div>
        </div>
      )}

      {/* View mode */}
      {!edit && (
        <>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3.5 m-0">
            {(
              [
                [t('details.phone'), patient.phoneE164],
                [t('details.email'), patient.email ?? '—'],
                [t('details.dateOfBirth'), dobFormatted ?? '—'],
                [t('details.mainComplaint'), patient.mainComplaint ?? '—'],
              ] as [string, string][]
            ).map(([label, value]) => (
              <div key={label} className="flex flex-col gap-1">
                <Kicker>{label}</Kicker>
                <p className="text-sm text-ink m-0 mt-0.5 leading-normal">{value}</p>
              </div>
            ))}
          </dl>
          <div>
            <Kicker>{t('details.notes')}</Kicker>
            <div className="mt-1.5 max-h-32 overflow-y-auto rounded-md bg-surface-2 py-2.5 px-3.5 text-sm text-ink leading-normal [scrollbar-width:thin]">
              {patient.notes || '—'}
            </div>
          </div>
        </>
      )}

      {/* Edit mode */}
      {edit && (
        <div className="flex flex-col gap-3.5">
          <div className="grid grid-cols-2 gap-x-6 gap-y-3.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="profile-fullName" className="text-sm font-semibold text-ink-2">
                {tForm('fullName')}
              </label>
              <input
                className={INPUT_CLASS}
                id="profile-fullName"
                value={form.fullName ?? ''}
                onChange={(e) => setField('fullName', e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="profile-phone" className="text-sm font-semibold text-ink-2">
                {tForm('phone')}
              </label>
              <input
                type="tel"
                className={INPUT_CLASS}
                id="profile-phone"
                value={form.phone ?? ''}
                onChange={(e) => setField('phone', e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="profile-email" className="text-sm font-semibold text-ink-2">
                {tForm('email')}
              </label>
              <input
                type="email"
                className={INPUT_CLASS}
                id="profile-email"
                value={form.email ?? ''}
                onChange={(e) => setField('email', e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="profile-dateOfBirth" className="text-sm font-semibold text-ink-2">
                {tForm('dateOfBirth')}
              </label>
              <input
                type="date"
                className={INPUT_CLASS}
                id="profile-dateOfBirth"
                value={form.dateOfBirth ?? ''}
                onChange={(e) => setField('dateOfBirth', e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="profile-mainComplaint" className="text-sm font-semibold text-ink-2">
              {tForm('mainComplaint')}
            </label>
            <textarea
              rows={2}
              maxLength={2000}
              className={TEXTAREA_CLASS}
              id="profile-mainComplaint"
              value={form.mainComplaint ?? ''}
              onChange={(e) => setField('mainComplaint', e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="profile-notes" className="text-sm font-semibold text-ink-2">
              {tForm('notes')}
            </label>
            <textarea
              rows={4}
              maxLength={5000}
              className={TEXTAREA_CLASS}
              id="profile-notes"
              value={form.notes ?? ''}
              onChange={(e) => setField('notes', e.target.value)}
            />
          </div>
          {saveError && <p className="text-sm text-status-alert m-0">{saveError}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              className="py-2 px-4 bg-terra text-surface border-none rounded-sm text-sm font-semibold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              onClick={() => void handleSave()}
              disabled={updatePatient.isPending}
              data-cy="save-patient-edit"
            >
              {updatePatient.isPending ? tForm('submitting') : tForm('submitEdit')}
            </button>
            <button
              type="button"
              className="py-2 px-4 bg-transparent text-ink-2 border border-line rounded-sm text-sm cursor-pointer"
              onClick={() => {
                setEdit(false);
                setSaveError(null);
              }}
            >
              {tCommon('cancel')}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
