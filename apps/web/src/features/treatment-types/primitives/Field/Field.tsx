import { type ReactNode, type JSX } from 'react';

interface FieldProps {
  label: string;
  required?: boolean;
  error?: string | null;
  children: ReactNode;
}

export function Field({ label, required = false, error, children }: FieldProps): JSX.Element {
  return (
    <div>
      <label className="block text-sm font-semibold text-ink-2 mb-1.5">
        {label} {required && <span className="text-terra">*</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-2xs text-terra">{error}</p>}
    </div>
  );
}
