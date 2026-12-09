'use client';

import { schemas } from '@clinic/shared';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type JSX,
  type KeyboardEvent,
  type Ref,
} from 'react';

import { usePatient, usePatientList } from '@/features/patients/api/usePatients';

export interface PatientPickerProps {
  value: string;
  onChange: (patientId: string) => void;
  /** Called when the user clicks "+ Create new patient". Caller handles rendering the form. */
  onRequestNewPatient?: () => void;
  /** Lets the dialog focus the field after opening. */
  inputRef?: Ref<HTMLInputElement>;
  invalid?: boolean;
  describedBy?: string;
}

const INPUT_CLASS =
  'block w-full h-[44px] sm:h-[40px] m-0 rounded-pc-md border-0 bg-white px-[12px] font-pc text-[16px] sm:text-[14.5px] text-pc-body placeholder:text-pc-quiet shadow-[inset_0_0_0_1px_var(--pc-field)] hover:shadow-[inset_0_0_0_1px_var(--pc-plum)] focus:shadow-[inset_0_0_0_2px_var(--pc-teal)] focus:hover:shadow-[inset_0_0_0_2px_var(--pc-teal)]';

const ROW_CLASS =
  'flex h-[40px] cursor-pointer items-center px-[12px] font-pc text-[14.5px] text-pc-body hover:bg-pc-fill active:bg-pc-fill-2';

export function PatientPicker({
  value,
  onChange,
  onRequestNewPatient,
  inputRef,
  invalid,
  describedBy,
}: PatientPickerProps): JSX.Element {
  const t = useTranslations('appointments.patientPicker');
  const listId = useId();
  const [query, setQuery] = useState('');
  const [internalSelectedName, setInternalSelectedName] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const blurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch the list whenever the dropdown is open — empty query returns the full
  // page-1 list of patients, a typed query narrows it. Gating on `showDropdown`
  // avoids a fetch when the modal mounts with the dropdown closed; the queryKey
  // includes the trimmed query string so React Query reuses the cache per term.
  const { data: patientList } = usePatientList({ q: query }, { enabled: showDropdown });
  const patients = patientList?.items ?? [];

  // Resolve the display name only when the patientId was set externally (edit-mode pre-fill
  // or inline patient creation) AND we don't already have a local name from a selection.
  const { data: selectedPatient } = usePatient(!internalSelectedName ? value : '');

  // The "create new patient" row is the last option, after the patients.
  const optionCount = patients.length + (onRequestNewPatient ? 1 : 0);
  const active = activeIndex < optionCount ? activeIndex : -1;
  const optionId = (index: number): string => `${listId}-option-${index}`;

  // Keep the keyboard-active option visible in the scrolling list.
  useEffect(() => {
    if (showDropdown && active >= 0) {
      document.getElementById(`${listId}-option-${active}`)?.scrollIntoView({ block: 'nearest' });
    }
  }, [showDropdown, active, listId]);

  function handleSelect(patient: schemas.PatientResponse): void {
    onChange(patient.id);
    setInternalSelectedName(patient.fullName);
    // Do NOT write the name into `query` — that would re-trigger usePatientList.
    // displayValue derives from internalSelectedName when value is set.
    setShowDropdown(false);
  }

  function handleCreateNew(): void {
    setShowDropdown(false);
    onRequestNewPatient?.();
  }

  function chooseOption(index: number): void {
    const patient = patients[index];
    if (patient) handleSelect(patient);
    else handleCreateNew();
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>): void {
    setQuery(e.target.value);
    if (value) onChange('');
    setInternalSelectedName('');
    setShowDropdown(true);
    setActiveIndex(-1);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>): void {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setShowDropdown(true);
      setActiveIndex(Math.min(optionCount - 1, active + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(Math.max(0, active - 1));
    } else if (e.key === 'Enter' && showDropdown && active >= 0) {
      e.preventDefault();
      chooseOption(active);
    } else if (e.key === 'Escape' && showDropdown) {
      // Closes the list only, not the whole dialog.
      e.preventDefault();
      e.stopPropagation();
      setShowDropdown(false);
    }
  }

  const displayValue = value ? internalSelectedName || selectedPatient?.fullName || query : query;

  return (
    <div className="relative">
      <input
        ref={inputRef}
        id="patientId"
        type="text"
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        aria-activedescendant={showDropdown && active >= 0 ? optionId(active) : undefined}
        className={INPUT_CLASS}
        placeholder={t('placeholder')}
        value={displayValue}
        data-cy="patient-picker-input"
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
          // With a patient already chosen the list stays closed until the user types.
          if (value === '') setShowDropdown(true);
        }}
        onBlur={() => {
          blurTimerRef.current = setTimeout(() => setShowDropdown(false), 200);
        }}
        autoComplete="off"
      />

      {showDropdown && (
        <div
          id={listId}
          role="listbox"
          aria-label={t('placeholder')}
          className="absolute inset-x-0 top-[calc(100%+4px)] z-10 max-h-[240px] overflow-y-auto rounded-[10px] bg-white py-[4px] shadow-pc-pop"
        >
          {patients.map((patient, index) => (
            <div
              key={patient.id}
              id={optionId(index)}
              role="option"
              aria-selected={active === index}
              className={clsx(ROW_CLASS, active === index && 'bg-pc-fill')}
              data-cy="patient-picker-option"
              onMouseEnter={() => setActiveIndex(index)}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(patient);
              }}
            >
              {patient.fullName}
            </div>
          ))}
          {onRequestNewPatient && (
            <div
              id={optionId(patients.length)}
              role="option"
              aria-selected={active === patients.length}
              className={clsx(
                ROW_CLASS,
                'text-pc-teal-ink',
                active === patients.length && 'bg-pc-fill',
              )}
              data-cy="create-new-patient-btn"
              onMouseEnter={() => setActiveIndex(patients.length)}
              onMouseDown={(e) => {
                e.preventDefault();
                handleCreateNew();
              }}
            >
              {t('createNew')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
