'use client';
import type { JSX } from 'react';

interface TreatmentTypeSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  'aria-label': string;
  disabled?: boolean;
}

const W = 44;
const H = 25;
const KNOB = H - 6; // 19px

export function TreatmentTypeSwitch({
  checked,
  onChange,
  'aria-label': ariaLabel,
  disabled = false,
}: TreatmentTypeSwitchProps): JSX.Element {
  return (
    <button
      role="switch"
      type="button"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={[
        'relative flex-shrink-0 rounded-pill border-0 p-0 cursor-pointer transition-colors',
        checked ? 'bg-terra' : 'bg-line-2',
        disabled ? 'opacity-50 cursor-not-allowed' : '',
      ].join(' ')}
      style={{ width: W, height: H, transitionDuration: 'var(--dur-base)' }}
    >
      <span
        className="absolute top-[3px] rounded-full bg-white"
        style={{
          width: KNOB,
          height: KNOB,
          left: checked ? W - KNOB - 3 : 3,
          boxShadow: '0 1px 3px rgba(70,50,30,.28)',
          transition: `left var(--dur-base) var(--ease-out-expo)`,
        }}
      />
    </button>
  );
}
