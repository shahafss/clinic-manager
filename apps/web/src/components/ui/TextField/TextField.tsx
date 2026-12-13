import type { InputHTMLAttributes, JSX, Ref } from 'react';

import clsx from 'clsx';

import { ErrorTooltip } from '@/components/ui/ErrorTooltip/ErrorTooltip';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'id'> {
  readonly id: string;
  readonly label: string;
  readonly type?: 'text' | 'email' | 'password' | 'date' | 'time' | 'number' | 'tel';
  readonly error?: string | undefined;
  readonly help?: string;
  /** Shown after the label in the quiet colour, for example "(optional)". */
  readonly hint?: string;
  /** Test hooks (`data-*`) for the error text. */
  readonly errorAttrs?: Record<`data-${string}`, string>;
  readonly ref?: Ref<HTMLInputElement>;
}

const INPUT_BASE =
  'block w-full h-[44px] sm:h-[40px] m-0 rounded-pc-md border-0 bg-white px-[12px] font-pc text-[16px] sm:text-[14.5px] text-pc-body placeholder:text-pc-quiet disabled:bg-pc-fill disabled:text-pc-quiet disabled:cursor-not-allowed disabled:shadow-[inset_0_0_0_1px_var(--pc-line)] disabled:hover:shadow-[inset_0_0_0_1px_var(--pc-line)]';

const INPUT_NORMAL =
  'shadow-[inset_0_0_0_1px_var(--pc-field)] hover:shadow-[inset_0_0_0_1px_var(--pc-plum)] focus:shadow-[inset_0_0_0_2px_var(--pc-teal)] focus:hover:shadow-[inset_0_0_0_2px_var(--pc-teal)]';

const INPUT_ERROR =
  'shadow-[inset_0_0_0_2px_var(--pc-err)] hover:shadow-[inset_0_0_0_2px_var(--pc-err)] focus:shadow-[inset_0_0_0_2px_var(--pc-err)]';

export function TextField({
  id,
  label,
  type = 'text',
  error,
  help,
  hint,
  errorAttrs,
  className,
  ref,
  ...rest
}: TextFieldProps): JSX.Element {
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const describedBy = [help ? helpId : null, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-[6px] font-pc">
      <label htmlFor={id} className="text-[13.5px] font-medium text-pc-plum">
        {label}
        {hint ? <span className="ms-[4px] font-normal text-pc-quiet">{hint}</span> : null}
      </label>
      <div className="relative">
        <input
          {...rest}
          ref={ref}
          id={id}
          type={type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={clsx(
            INPUT_BASE,
            type === 'date' || type === 'time' ? 'tabular-nums' : null,
            error ? INPUT_ERROR : INPUT_NORMAL,
            className,
          )}
        />
        {error ? (
          <ErrorTooltip {...errorAttrs} id={errorId} placement="above-end">
            {error}
          </ErrorTooltip>
        ) : null}
      </div>
      {help ? (
        <p id={helpId} className="m-0 text-[13px] text-pc-quiet">
          {help}
        </p>
      ) : null}
    </div>
  );
}
