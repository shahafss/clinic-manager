import type { ButtonHTMLAttributes, JSX, Ref } from 'react';

import clsx from 'clsx';

interface SwitchProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onChange' | 'role' | 'type' | 'aria-label' | 'aria-checked' | 'children'
> {
  /** The switch's accessible name. */
  readonly 'aria-label': string;
  readonly checked: boolean;
  readonly onChange: (next: boolean) => void;
  readonly ref?: Ref<HTMLButtonElement>;
}

/**
 * An on/off switch: a 38x22 track with an 18px knob; 44px touch area on phones. The focus
 * ring is the `.pc-ui` one (2px teal, 2px offset), drawn on the track; the button's own
 * ring is switched off with `!`, which beats the `.pc-ui :focus-visible` rule. A disabled
 * switch is `aria-disabled`, not natively disabled, so it keeps keyboard focus while a change
 * saves; it ignores clicks.
 */
export function Switch({
  checked,
  onChange,
  disabled,
  className,
  ref,
  ...rest
}: SwitchProps): JSX.Element {
  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
      className={clsx(
        'group m-0 inline-flex shrink-0 items-center border-0 bg-transparent p-0 max-[640px]:px-[3px] max-[640px]:py-[11px] focus-visible:!outline-none',
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        className,
      )}
    >
      <span
        className={clsx(
          'flex h-[22px] w-[38px] items-center rounded-full p-[2px] transition-[background-color] duration-150 ease-pc motion-reduce:transition-none group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-pc-teal',
          disabled ? 'bg-pc-fill-2' : checked ? 'bg-pc-teal' : 'bg-pc-field',
          !disabled && checked && 'group-hover:bg-pc-teal-ink group-active:bg-pc-teal-ink',
          !disabled && !checked && 'group-hover:bg-pc-quiet group-active:bg-pc-quiet',
        )}
      >
        <span
          className={clsx(
            'block h-[18px] shrink-0 w-[18px] rounded-full bg-white shadow-pc-chip transition-[margin] duration-150 ease-pc motion-reduce:transition-none',
            checked ? 'ms-[16px]' : 'ms-0',
          )}
        />
      </span>
    </button>
  );
}
