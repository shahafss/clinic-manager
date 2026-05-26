'use client';

import { schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { usePatient, usePatientList } from '@/features/patients/api/usePatients';

import styles from './PatientPicker.module.css';

export interface PatientPickerProps {
  value: string;
  onChange: (patientId: string) => void;
  /** Called when the user clicks "+ Create new patient". Caller handles rendering the form. */
  onRequestNewPatient?: () => void;
}

export function PatientPicker({ value, onChange, onRequestNewPatient }: PatientPickerProps) {
  const t = useTranslations('appointments.patientPicker');
  const [query, setQuery] = useState('');
  const [internalSelectedName, setInternalSelectedName] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch the list whenever the dropdown is open — empty query returns the full
  // page-1 list of patients, a typed query narrows it. Gating on `showDropdown`
  // avoids a fetch when the modal mounts with the dropdown closed; the queryKey
  // includes the trimmed query string so React Query reuses the cache per term.
  const { data: patientList } = usePatientList({ q: query }, { enabled: showDropdown });
  const patients = patientList?.items ?? [];

  // Resolve the display name only when the patientId was set externally (edit-mode pre-fill
  // or inline patient creation) AND we don't already have a local name from a selection.
  const { data: selectedPatient } = usePatient(!internalSelectedName ? value : '');

  function handleSelect(patient: schemas.PatientResponse) {
    onChange(patient.id);
    setInternalSelectedName(patient.fullName);
    // Do NOT write the name into `query` — that would re-trigger usePatientList.
    // displayValue derives from internalSelectedName when value is set.
    setShowDropdown(false);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value);
    if (value) onChange('');
    setInternalSelectedName('');
    setShowDropdown(true);
  }

  const displayValue = value ? internalSelectedName || selectedPatient?.fullName || query : query;

  return (
    <div className={styles.wrapper}>
      <input
        ref={inputRef}
        type="text"
        className={styles.input}
        placeholder={t('placeholder')}
        value={displayValue}
        data-cy="patient-picker-input"
        onChange={handleInputChange}
        onFocus={() => setShowDropdown(true)}
        onBlur={() => {
          setTimeout(() => setShowDropdown(false), 200);
        }}
        autoComplete="off"
      />

      {showDropdown && (
        <div className={styles.dropdown}>
          {patients.map((patient) => (
            <div
              key={patient.id}
              className={styles.option}
              data-cy="patient-picker-option"
              onMouseDown={() => handleSelect(patient)}
            >
              {patient.fullName}
            </div>
          ))}
          {onRequestNewPatient && (
            <button
              type="button"
              className={styles.createNewBtn}
              data-cy="create-new-patient-btn"
              onMouseDown={(e) => {
                e.preventDefault();
                setShowDropdown(false);
                onRequestNewPatient();
              }}
            >
              {t('createNew')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
