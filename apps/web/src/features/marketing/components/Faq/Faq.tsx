import { getTranslations } from 'next-intl/server';

import { FAQ_KEYS } from '../../content';
import { RICH_TEXT_TAGS } from '../../richText';
import { AngledShapes } from '../AngledShapes/AngledShapes';
import { FaqItem } from './FaqItem';

import type { JSX } from 'react';

/** Six questions in an 820px disclosure list; the first is open. */
export async function Faq(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.faq');

  return (
    <section
      id="faq"
      data-testid="section-faq"
      data-entrance="end"
      className="relative scroll-mt-[var(--pc-header-h)] overflow-clip bg-pc-ice pb-[64px] pt-[56px] lg:pb-[100px] lg:pt-[92px]"
    >
      <AngledShapes placement="faq" />
      <div className="relative mx-auto max-w-[1288px] px-[16px] text-center sm:px-[24px]">
        <h2 className="m-0 text-[28px] font-bold leading-[1.2] tracking-[-0.012em] text-pc-plum [text-wrap:balance] sm:text-[38px]">
          {t('title')}
        </h2>
        <div
          data-entrance-stagger
          className="mx-auto mt-[44px] grid max-w-[820px] gap-[12px] text-start"
        >
          {FAQ_KEYS.map((key, index) => (
            <FaqItem
              key={key}
              defaultOpen={index === 0}
              question={t.rich(`items.${key}.question`, RICH_TEXT_TAGS)}
              answer={t.rich(`items.${key}.answer`, RICH_TEXT_TAGS)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
