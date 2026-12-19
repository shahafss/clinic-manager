'use client';

import { DEFAULT_LOCALE, LOCALE_TO_DIR, LocaleSchema } from '@clinic/shared';
import {
  TREATMENT_SWATCHES,
  normalizeHex,
  parseHexInput,
  swatchIndexOf,
  swatchKeyIndex,
  treatmentTint,
} from '@clinic/utils/treatment-type';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type JSX, type KeyboardEvent } from 'react';

import { Icon } from '@/components/ui/Icon/Icon';
import { TextField } from '@/components/ui/TextField/TextField';
import { tintStyle } from '@/lib/tintStyle';

interface TreatmentTypeColorPickerProps {
  /** The chosen colour, '#rrggbb' (any saved value is accepted). */
  readonly value: string;
  readonly onChange: (hex: string) => void;
  /** The id of the element that names the colour group. */
  readonly labelId: string;
}

/** Fixed class pairs and names of the eight swatches, in tint order (no string building). */
const SWATCH_VIEWS = [
  { key: 'c1', classes: 'bg-pc-tint-1-bg text-pc-tint-1-fg' },
  { key: 'c2', classes: 'bg-pc-tint-2-bg text-pc-tint-2-fg' },
  { key: 'c3', classes: 'bg-pc-tint-3-bg text-pc-tint-3-fg' },
  { key: 'c4', classes: 'bg-pc-tint-4-bg text-pc-tint-4-fg' },
  { key: 'c5', classes: 'bg-pc-tint-5-bg text-pc-tint-5-fg' },
  { key: 'c6', classes: 'bg-pc-tint-6-bg text-pc-tint-6-fg' },
  { key: 'c7', classes: 'bg-pc-tint-7-bg text-pc-tint-7-fg' },
  { key: 'c8', classes: 'bg-pc-tint-8-bg text-pc-tint-8-fg' },
] as const;

const NEUTRAL_SWATCH = TREATMENT_SWATCHES[7];

export function TreatmentTypeColorPicker({
  value,
  onChange,
  labelId,
}: TreatmentTypeColorPickerProps): JSX.Element {
  const t = useTranslations('treatmentTypes.dialog');
  const tColors = useTranslations('treatmentTypes.colors');
  const parsedLocale = LocaleSchema.safeParse(useLocale());
  const dir = LOCALE_TO_DIR[parsedLocale.success ? parsedLocale.data : DEFAULT_LOCALE];
  const swatchRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [codeText, setCodeText] = useState(value.replace('#', ''));
  const chosenIndex = swatchIndexOf(value);

  // A swatch or the colour chooser changed the colour: the code field follows. Typing a
  // code that reached six characters already equals the value, so it is left as typed.
  useEffect(() => {
    setCodeText((current) => (parseHexInput(current).color === value ? current : value.slice(1)));
  }, [value]);

  // A swatch chosen by click or key: the colour, and the code field with it (a partial
  // code typed before is replaced even when the same swatch was already chosen).
  const chooseSwatch = (hex: string): void => {
    setCodeText(hex.slice(1));
    onChange(hex);
  };

  const handleSwatchKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const next = swatchKeyIndex(chosenIndex, event.key, dir, TREATMENT_SWATCHES.length);
    const nextHex = next === null ? undefined : TREATMENT_SWATCHES[next];
    if (next === null || nextHex === undefined) return;
    event.preventDefault();
    chooseSwatch(nextHex);
    swatchRefs.current[next]?.focus();
  };

  // Enter in the code field must not submit the form while the code is incomplete.
  const handleCodeKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter' && parseHexInput(codeText).color === null) event.preventDefault();
  };

  const handleCodeChange = (raw: string): void => {
    const { text, color } = parseHexInput(raw);
    setCodeText(text);
    if (color !== null) onChange(color);
  };

  return (
    <div className="grid gap-[12px]">
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="grid grid-cols-8 gap-[8px] max-[640px]:grid-cols-4"
      >
        {TREATMENT_SWATCHES.map((hex, index) => {
          const view = SWATCH_VIEWS[index];
          if (view === undefined) return null;
          const checked = chosenIndex === index;
          return (
            <button
              key={hex}
              ref={(element) => {
                swatchRefs.current[index] = element;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={tColors(view.key)}
              tabIndex={checked || (chosenIndex < 0 && index === 0) ? 0 : -1}
              data-testid="treatment-type-swatch"
              data-index={index}
              onClick={() => chooseSwatch(hex)}
              onKeyDown={handleSwatchKeyDown}
              className={clsx(
                'm-0 grid h-[44px] cursor-pointer place-items-center rounded-[8px] border-0 p-0 font-pc text-[12.5px] font-semibold',
                view.classes,
                checked ? 'shadow-[inset_0_0_0_2px_currentColor]' : 'hover:shadow-pc-chip',
                'active:brightness-95',
              )}
            >
              {checked ? <Icon name="check" size={16} aria-hidden="true" /> : 'Aa'}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-[10px]">
        <span className="text-[13px] text-pc-quiet">{t('customColor')}</span>
        <label
          style={tintStyle(treatmentTint(value))}
          className="relative block h-[34px] w-[34px] shrink-0 cursor-pointer rounded-[8px] bg-[var(--tint-bg)] shadow-[inset_0_0_0_1px_var(--pc-line)] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pc-teal max-[640px]:h-[44px] max-[640px]:w-[44px]"
        >
          <input
            type="color"
            value={normalizeHex(value) ?? NEUTRAL_SWATCH}
            onChange={(event) => onChange(event.target.value)}
            aria-label={t('colorChooser')}
            data-testid="treatment-type-color-chooser"
            className="absolute inset-0 m-0 h-full w-full cursor-pointer border-0 p-0 opacity-0"
          />
        </label>
        <TextField
          id="tt-color-code"
          label={t('colorCode')}
          labelHidden
          prefix="#"
          dir="ltr"
          spellCheck={false}
          wrapperClassName="min-w-0 max-w-[150px] flex-1"
          value={codeText}
          onChange={(event) => handleCodeChange(event.target.value)}
          onKeyDown={handleCodeKeyDown}
        />
      </div>
    </div>
  );
}
