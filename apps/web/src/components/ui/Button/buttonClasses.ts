import clsx from 'clsx';

export type ButtonVariant = 'primary' | 'crimson' | 'secondary' | 'quiet';
export type ButtonSize = 'md' | 'lg' | 'sm';

interface ButtonClassOptions {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly fullWidth?: boolean;
  readonly iconOnly?: boolean;
  readonly loading?: boolean;
}

const BASE =
  'inline-flex items-center justify-center gap-[8px] font-pc font-medium whitespace-nowrap no-underline border-0 transition-colors duration-150 ease-pc motion-reduce:transition-none';

// Disabled grounds: the hover and pressed colours must not apply to a disabled control.
const DISABLED_FILLED =
  'disabled:bg-pc-fill-2 disabled:text-pc-quiet disabled:shadow-none disabled:cursor-not-allowed disabled:hover:bg-pc-fill-2 disabled:active:bg-pc-fill-2 aria-disabled:bg-pc-fill-2 aria-disabled:text-pc-quiet aria-disabled:shadow-none aria-disabled:cursor-not-allowed aria-disabled:hover:bg-pc-fill-2 aria-disabled:active:bg-pc-fill-2';

const DISABLED_QUIET =
  'disabled:bg-transparent disabled:text-pc-quiet disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:active:bg-transparent aria-disabled:bg-transparent aria-disabled:text-pc-quiet aria-disabled:cursor-not-allowed aria-disabled:hover:bg-transparent aria-disabled:active:bg-transparent';

const VARIANT_COLOURS: Record<ButtonVariant, string> = {
  primary: 'bg-pc-teal text-white hover:bg-pc-teal-ink active:bg-pc-teal-ink',
  crimson: 'bg-pc-crimson text-white hover:bg-pc-crimson-hover active:bg-pc-crimson-hover',
  secondary:
    'bg-white text-pc-plum shadow-[inset_0_0_0_1px_var(--pc-line)] hover:bg-pc-fill active:bg-pc-fill-2',
  quiet: 'bg-transparent text-pc-teal-ink hover:bg-pc-teal-soft active:bg-pc-teal-soft',
};

const VARIANT_DISABLED: Record<ButtonVariant, string> = {
  primary: DISABLED_FILLED,
  crimson: DISABLED_FILLED,
  secondary: DISABLED_FILLED,
  quiet: DISABLED_QUIET,
};

// Icon-only quiet buttons (bell, drawer close, toast dismiss): neutral glyph, soft grey hover.
const QUIET_ICON_COLOURS = 'bg-transparent text-pc-nav hover:bg-pc-fill active:bg-pc-fill';

// Phone heights are 44px below `sm`; the large size is 46px everywhere.
const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'h-[44px] sm:h-[40px] text-[14.5px] rounded-pc-md',
  lg: 'h-[46px] text-[15.5px] rounded-pc-md',
  sm: 'h-[44px] sm:h-[32px] text-[13.5px] rounded-[7px]',
};

const ICON_ONLY_CLASSES: Record<ButtonSize, string> = {
  md: 'w-[44px] sm:w-[40px] p-0',
  lg: 'w-[46px] p-0',
  sm: 'w-[44px] sm:w-[32px] p-0',
};

const SIDE_PADDING: Record<ButtonSize, string> = {
  md: 'px-[16px]',
  lg: 'px-[16px]',
  sm: 'px-[11px]',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  iconOnly = false,
  loading = false,
}: ButtonClassOptions = {}): string {
  const quietIcon = iconOnly && variant === 'quiet';
  return clsx(
    BASE,
    quietIcon ? QUIET_ICON_COLOURS : VARIANT_COLOURS[variant],
    // A loading button keeps its default colours; it is only not clickable.
    loading ? 'cursor-wait' : ['cursor-pointer', VARIANT_DISABLED[variant]],
    SIZE_CLASSES[size],
    iconOnly ? ICON_ONLY_CLASSES[size] : SIDE_PADDING[size],
    fullWidth && 'w-full',
  );
}
