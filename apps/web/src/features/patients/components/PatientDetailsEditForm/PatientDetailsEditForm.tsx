'use client';

import { useEffect, useRef, useState, type JSX } from 'react';

import { useTranslations } from 'next-intl';

import type { schemas } from '@clinic/shared';
import { patientUpdatePayload, type PatientEditValues } from '@clinic/utils/patient';

import { Button } from '@/components/ui/Button/Button';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { TextAreaField } from '@/components/ui/TextAreaField/TextAreaField';
import { TextField } from '@/components/ui/TextField/TextField';
import { useUpdatePatient } from '@/features/patients/api/usePatients';

interface PatientDetailsEditFormProps {
  readonly patient: schemas.PatientResponse;
  /** Called after a successful save and on Cancel. */
  readonly onDone: () => void;
}

export function PatientDetailsEditForm({
  patient,
  onDone,
}: PatientDetailsEditFormProps): JSX.Element {
  const t = useTranslations('patients');
  const tCommon = useTranslations('common');
  const updatePatient = useUpdatePatient(patient.id);

  const fullNameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fullNameRef.current?.focus();
  }, []);

  const [saveError, setSaveError] = useState<string | null>(null);
  const [form, setForm] = useState<PatientEditValues>({
    fullName: patient.fullName,
    phone: patient.phoneE164,
    email: patient.email ?? '',
    dateOfBirth: patient.dateOfBirth ?? '',
    mainComplaint: patient.mainComplaint ?? '',
    notes: patient.notes ?? '',
  });

  function setField(key: keyof PatientEditValues, value: string): void {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(): Promise<void> {
    setSaveError(null);
    try {
      await updatePatient.mutateAsync(patientUpdatePayload(form));
      onDone();
    } catch {
      setSaveError(t('form.errors.generic'));
    }
  }

  return (
    <div className="grid gap-[16px]">
      {saveError ? <InlineMessage kind="error">{saveError}</InlineMessage> : null}

      <div className="grid grid-cols-2 gap-[16px] max-[640px]:grid-cols-1">
        <TextField
          id="profile-fullName"
          ref={fullNameRef}
          label={t('fields.fullName')}
          value={form.fullName}
          onChange={(event) => setField('fullName', event.target.value)}
          required
        />
        <TextField
          id="profile-phone"
          type="tel"
          label={t('fields.phone')}
          value={form.phone}
          onChange={(event) => setField('phone', event.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-[16px] max-[640px]:grid-cols-1">
        <TextField
          id="profile-email"
          type="email"
          label={t('fields.email')}
          hint={t('fields.optional')}
          value={form.email}
          onChange={(event) => setField('email', event.target.value)}
        />
        <TextField
          id="profile-dateOfBirth"
          type="date"
          label={t('fields.dateOfBirth')}
          hint={t('fields.optional')}
          value={form.dateOfBirth}
          onChange={(event) => setField('dateOfBirth', event.target.value)}
        />
      </div>

      <TextAreaField
        id="profile-mainComplaint"
        rows={2}
        maxLength={2000}
        label={t('fields.reason')}
        hint={t('fields.optional')}
        value={form.mainComplaint}
        onChange={(event) => setField('mainComplaint', event.target.value)}
      />

      <TextAreaField
        id="profile-notes"
        rows={4}
        maxLength={5000}
        label={t('fields.notes')}
        hint={t('fields.optional')}
        value={form.notes}
        onChange={(event) => setField('notes', event.target.value)}
      />

      <div className="flex gap-[10px] max-[640px]:[&>*]:flex-1">
        <Button
          loading={updatePatient.isPending}
          onClick={() => void handleSave()}
          data-cy="save-patient-edit"
        >
          {updatePatient.isPending ? t('form.submitting') : t('form.submitEdit')}
        </Button>
        <Button variant="secondary" onClick={onDone}>
          {tCommon('cancel')}
        </Button>
      </div>
    </div>
  );
}
