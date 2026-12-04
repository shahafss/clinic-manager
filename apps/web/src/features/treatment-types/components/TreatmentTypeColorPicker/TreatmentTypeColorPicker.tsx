'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState, type JSX } from 'react';

import { CheckIcon } from '@/components/ui/icons/CheckIcon';
import { TREATMENT_TYPE_PALETTE } from '@/features/treatment-types/constants';

interface TreatmentTypeColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
}

export function TreatmentTypeColorPicker({
  value,
  onChange,
}: TreatmentTypeColorPickerProps): JSX.Element {
  const t = useTranslations('treatmentTypes.modal');
  const isCustom = !TREATMENT_TYPE_PALETTE.some((p) => p.hex.toLowerCase() === value.toLowerCase());
  const [hexText, setHexText] = useState(value.replace('#', ''));

  useEffect(() => {
    setHexText(value.replace('#', ''));
  }, [value]);

  const handleHexTextChange = (raw: string) => {
    const clean = raw.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
    setHexText(clean);
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      onChange('#' + clean);
    }
  };

  return (
    <div>
      {/* Brand swatches */}
      <div className="grid grid-cols-9 gap-2.5 mb-3.5">
        {TREATMENT_TYPE_PALETTE.map((p) => {
          const isSelected = p.hex.toLowerCase() === value.toLowerCase();
          return (
            <button
              key={p.hex}
              type="button"
              title={p.name}
              onClick={() => onChange(p.hex)}
              className="aspect-square rounded-full cursor-pointer border-2 border-surface relative cm-lift"
              style={{
                background: p.hex,
                boxShadow: isSelected ? `0 0 0 2px ${p.hex}` : '0 0 0 1px var(--line-2)',
              }}
            >
              {isSelected && (
                <span className="absolute inset-0 flex items-center justify-center text-white">
                  <CheckIcon size={15} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Custom hex input */}
      <div className="flex items-center gap-2.5">
        <span className={`text-sm font-semibold ${isCustom ? 'text-terra' : 'text-ink-3'}`}>
          {t('colorCustomLabel')}
        </span>

        {/* Native color picker overlaid on swatch preview */}
        <div className="relative w-[34px] h-[34px] rounded-[9px] overflow-hidden border border-line-2 flex-shrink-0">
          <span className="absolute inset-0" style={{ background: value }} />
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute opacity-0 cursor-pointer"
            style={{ inset: -4, width: '150%', height: '150%' }}
          />
        </div>

        {/* Hex text field */}
        <div
          className={`flex items-center flex-1 max-w-[150px] h-10 rounded-sm overflow-hidden bg-surface border border-solid ${isCustom ? 'border-terra' : 'border-line'}`}
        >
          <span className="ps-3 text-md font-bold text-ink-3">#</span>
          <input
            type="text"
            value={hexText}
            onChange={(e) => handleHexTextChange(e.target.value)}
            spellCheck={false}
            maxLength={6}
            className="flex-1 min-w-0 border-0 outline-none bg-transparent pe-2.5 ps-0.5 text-md font-mono tracking-wide text-ink lowercase"
          />
        </div>
      </div>
    </div>
  );
}
