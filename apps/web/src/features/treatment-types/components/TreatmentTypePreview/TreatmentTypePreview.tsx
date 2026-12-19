'use client';

import { todayDate } from '@clinic/utils/calendar';
import { treatmentPreviewItem } from '@clinic/utils/treatment-type';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { CalendarEventBlock } from '@/features/calendar/components/CalendarEventBlock/CalendarEventBlock';

interface TreatmentTypePreviewProps {
  /** The raw field texts and colour of the form. */
  readonly name: string;
  readonly duration: string;
  readonly colorHex: string;
}

export function TreatmentTypePreview({
  name,
  duration,
  colorHex,
}: TreatmentTypePreviewProps): JSX.Element {
  const t = useTranslations('treatmentTypes.dialog');
  const locale = useLocale();
  const [today] = useState(todayDate);
  const item = treatmentPreviewItem({
    name,
    duration,
    colorHex,
    patientLabel: t('previewPatient'),
    treatmentPlaceholder: t('previewTreatment'),
    day: today,
  });

  return (
    <div data-testid="treatment-type-preview" className="grid gap-[6px] font-pc">
      <span className="text-[13.5px] font-medium text-pc-plum">{t('preview')}</span>
      <div
        aria-hidden="true"
        className="relative h-[74px] rounded-[8px] bg-white shadow-[inset_0_0_0_1px_var(--pc-line)]"
      >
        <div className="pointer-events-none absolute start-[6px] end-[45%] top-[5px] h-[62px] max-[640px]:end-[30%]">
          <CalendarEventBlock item={item} locale={locale} />
        </div>
      </div>
    </div>
  );
}
