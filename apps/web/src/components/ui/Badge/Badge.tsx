import type { CSSProperties, HTMLAttributes, JSX } from 'react';

import clsx from 'clsx';

interface BadgeBaseProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'style'> {
  readonly size?: 'md' | 'sm';
}

interface PlainBadgeProps extends BadgeBaseProps {
  readonly tone: 'neutral' | 'soon' | 'info' | 'warn';
  readonly style?: never;
}

interface TintBadgeProps extends BadgeBaseProps {
  readonly tone: 'tint';
  /** The `--tint-bg` / `--tint-fg` pair from `tintStyle`. */
  readonly style?: CSSProperties;
}

type BadgeProps = PlainBadgeProps | TintBadgeProps;

const TONE_CLASSES: Record<BadgeProps['tone'], string> = {
  neutral: 'bg-pc-fill-2 text-pc-nav',
  soon: 'bg-pc-lavender text-pc-soon-ink',
  info: 'bg-pc-info-bg text-pc-info',
  warn: 'bg-pc-warn-bg text-pc-warn',
  tint: 'bg-[var(--tint-bg)] text-[var(--tint-fg)]',
};

const SIZE_CLASSES: Record<'md' | 'sm', string> = {
  md: 'h-[22px] px-[8px] text-[12.5px]',
  sm: 'h-[20px] px-[6px] text-[11.5px]',
};

export function Badge({ tone, size = 'md', className, ...rest }: BadgeProps): JSX.Element {
  return (
    <span
      {...rest}
      className={clsx(
        'inline-flex items-center gap-[6px] whitespace-nowrap rounded-pc-sm font-pc font-medium tabular-nums',
        SIZE_CLASSES[size],
        TONE_CLASSES[tone],
        className,
      )}
    />
  );
}
