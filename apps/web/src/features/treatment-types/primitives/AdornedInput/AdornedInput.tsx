import { type InputHTMLAttributes, type JSX } from 'react';

interface AdornedInputProps extends InputHTMLAttributes<HTMLInputElement> {
  prefix?: string;
  suffix?: string;
  invalid?: boolean;
}

export function AdornedInput({
  prefix,
  suffix,
  invalid = false,
  className = '',
  ...props
}: AdornedInputProps): JSX.Element {
  return (
    <div
      className={[
        'flex items-center h-11 bg-surface border border-solid rounded-md overflow-hidden transition-[border-color,box-shadow] duration-fast',
        invalid
          ? 'border-terra shadow-[0_0_0_3px_color-mix(in_srgb,var(--terra)_15%,transparent)]'
          : 'border-line focus-within:border-terra focus-within:shadow-focus',
      ].join(' ')}
    >
      {prefix && <span className="cm-num ps-3.5 pe-1 text-md font-bold text-ink-2">{prefix}</span>}
      <input
        className={[
          'flex-1 min-w-0 h-full border-0 outline-none bg-transparent text-md text-ink',
          prefix ? 'ps-1 pe-3.5' : 'px-3.5',
          className,
        ].join(' ')}
        {...props}
      />
      {suffix && <span className="pe-3.5 text-base font-semibold text-ink-3">{suffix}</span>}
    </div>
  );
}
