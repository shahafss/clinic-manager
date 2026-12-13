import type { JSX, Ref, TextareaHTMLAttributes } from 'react';

import clsx from 'clsx';

import { ErrorTooltip } from '@/components/ui/ErrorTooltip/ErrorTooltip';

interface TextAreaFieldProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  readonly id: string;
  readonly label: string;
  /** Shown after the label in the quiet colour, for example "(optional)". */
  readonly hint?: string;
  readonly error?: string | undefined;
  /** Test hooks (`data-*`) for the error text. */
  readonly errorAttrs?: Record<`data-${string}`, string>;
  readonly ref?: Ref<HTMLTextAreaElement>;
}

const AREA_BASE =
  'block w-full min-h-[88px] m-0 resize-y rounded-pc-md border-0 bg-white px-[12px] py-[10px] font-pc text-[16px] sm:text-[14.5px] leading-[1.45] text-pc-body placeholder:text-pc-quiet disabled:bg-pc-fill disabled:text-pc-quiet disabled:cursor-not-allowed disabled:shadow-[inset_0_0_0_1px_var(--pc-line)] disabled:hover:shadow-[inset_0_0_0_1px_var(--pc-line)]';

const AREA_NORMAL =
  'shadow-[inset_0_0_0_1px_var(--pc-field)] hover:shadow-[inset_0_0_0_1px_var(--pc-plum)] focus:shadow-[inset_0_0_0_2px_var(--pc-teal)] focus:hover:shadow-[inset_0_0_0_2px_var(--pc-teal)]';

const AREA_ERROR =
  'shadow-[inset_0_0_0_2px_var(--pc-err)] hover:shadow-[inset_0_0_0_2px_var(--pc-err)] focus:shadow-[inset_0_0_0_2px_var(--pc-err)]';

export function TextAreaField({
  id,
  label,
  hint,
  error,
  errorAttrs,
  className,
  'aria-describedby': ariaDescribedBy,
  ref,
  ...rest
}: TextAreaFieldProps): JSX.Element {
  const errorId = `${id}-error`;
  const describedBy = [ariaDescribedBy, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-[6px] font-pc">
      <label htmlFor={id} className="text-[13.5px] font-medium text-pc-plum">
        {label}
        {hint ? <span className="ms-[4px] font-normal text-pc-quiet">{hint}</span> : null}
      </label>
      <div className="relative">
        <textarea
          {...rest}
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={clsx(AREA_BASE, error ? AREA_ERROR : AREA_NORMAL, className)}
        />
        {error ? (
          <ErrorTooltip {...errorAttrs} id={errorId} placement="above-end">
            {error}
          </ErrorTooltip>
        ) : null}
      </div>
    </div>
  );
}
