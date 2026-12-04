import { getTranslations } from 'next-intl/server';

import { TREATMENT_TYPES } from '../../content';
import { RICH_TEXT_TAGS } from '../../richText';
import { TreatmentTypeCard } from './TreatmentTypeCard';

import type { JSX } from 'react';

/** Example treatment types: name, kind and duration in four tinted cards. */
export async function TreatmentTypes(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.types');

  return (
    <section
      data-testid="section-types"
      data-entrance="start"
      className="overflow-clip bg-white px-[16px] pb-[64px] pt-[36px] text-center sm:px-[24px] lg:pb-[92px]"
    >
      <div className="mx-auto max-w-[1240px]">
        <h2 className="m-0 text-[28px] font-bold leading-[1.2] tracking-[-0.012em] text-pc-plum [text-wrap:balance] sm:text-[38px]">
          {t('title')}
        </h2>
        <p className="mx-auto mb-0 mt-[16px] max-w-[720px] text-[17px] leading-[1.65]">
          {t.rich('lead', RICH_TEXT_TAGS)}
        </p>
        <div
          data-entrance-stagger
          className="mt-[44px] grid grid-cols-2 gap-[14px] sm:gap-[22px] lg:grid-cols-4"
        >
          {TREATMENT_TYPES.map(({ key, tint }) => (
            <TreatmentTypeCard
              key={key}
              tint={tint}
              name={t(`items.${key}.name`)}
              kind={t(`items.${key}.kind`)}
              duration={t(`items.${key}.duration`)}
            />
          ))}
        </div>
        <p className="mx-0 mb-0 mt-[18px] text-[14px] italic text-pc-quiet">{t('note')}</p>
      </div>
    </section>
  );
}
