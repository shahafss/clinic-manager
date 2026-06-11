'use client';

import { schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { usePatient, usePatientList } from '@/features/patients/api/usePatients';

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
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        className="w-full py-2 px-3 border border-line rounded-md text-base text-ink bg-surface focus:outline focus:outline-2 focus:outline-terra focus:outline-offset-1"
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
        <div className="absolute top-[calc(100%+4px)] inset-x-0 bg-surface border border-line rounded-md shadow-md z-overlay max-h-48 overflow-y-auto">
          {patients.map((patient) => (
            <div
              key={patient.id}
              className="py-2 px-3 cursor-pointer text-sm text-ink hover:bg-surface-3"
              data-cy="patient-picker-option"
              onMouseDown={() => handleSelect(patient)}
            >
              {patient.fullName}
            </div>
          ))}
          {onRequestNewPatient && (
            <button
              type="button"
              className="block w-full py-2 px-3 border-none bg-transparent cursor-pointer text-sm text-terra text-start hover:bg-surface-2"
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
