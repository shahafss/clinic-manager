'use client';

import { schemas } from '@clinic/shared';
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
  const [query, setQuery] = useState('');
  const [internalSelectedName, setInternalSelectedName] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: patientList } = usePatientList({ q: query });
  const patients = patientList?.items ?? [];

  // Resolve the display name for a patient id set externally (edit mode or inline-created),
  // i.e. one the user did not pick from this dropdown.
  const { data: selectedPatient } = usePatient(value);

  function handleSelect(patient: schemas.PatientResponse) {
    onChange(patient.id);
    setInternalSelectedName(patient.fullName);
    setQuery(patient.fullName);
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
        placeholder="Search patients…"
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
              + Create new patient
            </button>
          )}
        </div>
      )}
    </div>
  );
}
