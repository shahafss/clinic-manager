import type { JSX, ReactNode, Ref, SelectHTMLAttributes } from 'react';

import clsx from 'clsx';

import { ErrorTooltip } from '@/components/ui/ErrorTooltip/ErrorTooltip';
import { Icon } from '@/components/ui/Icon/Icon';

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  readonly id: string;
  readonly label: string;
  readonly error?: string | undefined;
  /** Keeps the label for screen readers and hides it visually. */
  readonly hideLabel?: boolean;
  /** A node at the start of the field, such as the treatment type's colour mark. */
  readonly leading?: ReactNode;
  readonly ref?: Ref<HTMLSelectElement>;
}

const SELECT_BASE =
  'block w-full h-[44px] sm:h-[40px] m-0 cursor-pointer appearance-none rounded-pc-md border-0 bg-white pe-[38px] font-pc text-[16px] sm:text-[14.5px] text-pc-body disabled:bg-pc-fill disabled:text-pc-quiet disabled:cursor-not-allowed disabled:shadow-[inset_0_0_0_1px_var(--pc-line)] disabled:hover:shadow-[inset_0_0_0_1px_var(--pc-line)]';

const SELECT_NORMAL =
  'shadow-[inset_0_0_0_1px_var(--pc-field)] hover:shadow-[inset_0_0_0_1px_var(--pc-plum)] focus:shadow-[inset_0_0_0_2px_var(--pc-teal)] focus:hover:shadow-[inset_0_0_0_2px_var(--pc-teal)]';

const SELECT_ERROR =
  'shadow-[inset_0_0_0_2px_var(--pc-err)] hover:shadow-[inset_0_0_0_2px_var(--pc-err)] focus:shadow-[inset_0_0_0_2px_var(--pc-err)]';

export function SelectField({
  id,
  label,
  hideLabel = false,
  error,
  leading,
  className,
  'aria-describedby': ariaDescribedBy,
  children,
  ref,
  ...rest
}: SelectFieldProps): JSX.Element {
  const errorId = `${id}-error`;
  const describedBy = [ariaDescribedBy, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-[6px] font-pc">
      <label
        htmlFor={id}
        className={hideLabel ? 'sr-only' : 'text-[13.5px] font-medium text-pc-plum'}
      >
        {label}
      </label>
      <div className="relative">
        {leading ? (
          <span className="pointer-events-none absolute inset-y-0 start-[12px] flex items-center">
            {leading}
          </span>
        ) : null}
        <select
          {...rest}
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={clsx(
            SELECT_BASE,
            leading ? 'ps-[34px]' : 'ps-[12px]',
            error ? SELECT_ERROR : SELECT_NORMAL,
            className,
          )}
        >
          {children}
        </select>
        <Icon
          name="down"
          size={18}
          className="pointer-events-none absolute end-[10px] top-1/2 -translate-y-1/2 text-pc-quiet"
        />
        {error ? (
          <ErrorTooltip id={errorId} placement="above-end">
            {error}
          </ErrorTooltip>
        ) : null}
      </div>
    </div>
  );
}
