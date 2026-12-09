import type { InputHTMLAttributes, JSX, Ref } from 'react';

import clsx from 'clsx';

import { Icon } from '@/components/ui/Icon/Icon';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'id'> {
  readonly id: string;
  readonly label: string;
  readonly ref?: Ref<HTMLInputElement>;
}

export function Checkbox({
  id,
  label,
  className,
  disabled,
  ref,
  ...rest
}: CheckboxProps): JSX.Element {
  return (
    <label
      htmlFor={id}
      className={clsx(
        'inline-flex min-h-[44px] items-center gap-[9px] font-pc text-[14.5px] sm:min-h-0',
        disabled ? 'cursor-not-allowed text-pc-quiet' : 'cursor-pointer text-pc-body',
        className,
      )}
    >
      <span className="relative inline-flex h-[18px] w-[18px] shrink-0">
        <input
          {...rest}
          ref={ref}
          id={id}
          type="checkbox"
          disabled={disabled}
          className="peer absolute inset-0 m-0 h-full w-full cursor-[inherit] appearance-none rounded-[5px] border-0 bg-white shadow-[inset_0_0_0_1px_var(--pc-field)] transition-colors duration-150 ease-pc hover:shadow-[inset_0_0_0_1px_var(--pc-plum)] checked:bg-pc-teal checked:shadow-none checked:hover:bg-pc-teal-ink checked:hover:shadow-none active:bg-pc-fill-2 checked:active:bg-pc-teal-ink focus-visible:shadow-[0_0_0_2px_white,0_0_0_4px_var(--pc-teal)] focus-visible:hover:shadow-[0_0_0_2px_white,0_0_0_4px_var(--pc-teal)] disabled:bg-pc-fill disabled:shadow-[inset_0_0_0_1px_var(--pc-line)] disabled:checked:bg-pc-field motion-reduce:transition-none"
        />
        <Icon
          name="check"
          size={14}
          stroke={2.4}
          className="pointer-events-none absolute start-[2px] top-[2px] text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      {label}
    </label>
  );
}
