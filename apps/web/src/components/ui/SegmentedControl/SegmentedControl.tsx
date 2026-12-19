import type { ButtonHTMLAttributes, HTMLAttributes, JSX } from 'react';

import clsx from 'clsx';

interface SegmentedOption<V extends string> extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'onChange' | 'children'
> {
  readonly value: V;
  readonly label: string;
  readonly 'data-cy'?: string;
  /** Shown after the label, as part of the button's name. */
  readonly count?: number | undefined;
  /** Extra `data-*` attributes for the button. */
  readonly dataAttrs?: Record<`data-${string}`, string>;
}

interface SegmentedControlProps<V extends string> {
  /** The name of the group, read by assistive technology. */
  readonly label: string;
  readonly options: readonly SegmentedOption<V>[];
  readonly value: V;
  readonly onChange: (value: V) => void;
  readonly fullWidth?: boolean;
  readonly size?: 'md' | 'phone';
  /** Attributes of the group element (for example `data-cy`). */
  readonly groupProps?: HTMLAttributes<HTMLDivElement> & {
    readonly 'data-cy'?: string;
    readonly 'data-testid'?: string;
  };
}

export function SegmentedControl<V extends string>({
  label,
  options,
  value,
  onChange,
  fullWidth = false,
  size = 'md',
  groupProps,
}: SegmentedControlProps<V>): JSX.Element {
  const { className: groupClassName, ...groupRest } = groupProps ?? {};
  return (
    <div
      {...groupRest}
      role="group"
      aria-label={label}
      className={clsx(
        'items-stretch gap-0 rounded-pc-md bg-pc-fill p-[3px] font-pc text-[13.5px]',
        fullWidth ? 'flex w-full' : 'inline-flex',
        groupClassName,
      )}
    >
      {options.map(
        ({
          value: optionValue,
          label: optionLabel,
          count,
          dataAttrs,
          className,
          disabled,
          ...rest
        }) => {
          const current = optionValue === value;
          return (
            <button
              key={optionValue}
              {...rest}
              {...dataAttrs}
              type="button"
              aria-pressed={current}
              disabled={disabled}
              onClick={() => onChange(optionValue)}
              className={clsx(
                'm-0 flex cursor-pointer items-center justify-center gap-[6px] whitespace-nowrap rounded-pc-sm border-0 px-[13px] font-pc transition-colors duration-150 ease-pc motion-reduce:transition-none',
                size === 'phone' ? 'h-[30px] min-w-0 flex-1' : 'h-[32px]',
                fullWidth ? 'flex-1' : null,
                current
                  ? 'bg-white font-medium text-pc-plum shadow-pc-chip disabled:cursor-default'
                  : 'bg-transparent text-pc-nav hover:bg-pc-fill-2 active:bg-pc-fill-2 disabled:cursor-not-allowed disabled:text-pc-quiet disabled:hover:bg-transparent',
                className,
              )}
            >
              {optionLabel}
              {count === undefined ? null : (
                <span className="text-[12px] font-normal text-pc-quiet tabular-nums">{count}</span>
              )}
            </button>
          );
        },
      )}
    </div>
  );
}
