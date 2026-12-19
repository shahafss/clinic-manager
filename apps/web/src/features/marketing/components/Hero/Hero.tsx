import { getTranslations } from 'next-intl/server';

import { RICH_TEXT_TAGS } from '../../richText';
import { AngledShapes } from '../AngledShapes/AngledShapes';
import { HeroCalendar } from './HeroCalendar';

import type { JSX } from 'react';

/*
 * Calendar placement (assets/geometry.json). The hero calendar images carry no baked
 * shadow and no transparent padding: they are the visible calendar only (week 774x549
 * CSS px, phone 364x526), and the soft shadow is a CSS `drop-shadow` on the `<img>`
 * (HeroCalendar). From 1380px the week image is shown at full width, 70px beyond the art
 * column's outer edge (`-end-[70px]`) with its top at 55px, so the calendar bottom
 * (55 + 549 = 604px) hangs 44px below the 560px band (top is 55, not the 56 in
 * geometry.json, to keep that 44px overhang). Between `xl` (1280px) and 1379px
 * the 70px offset cut ~46px off the reminder card and left the calendar almost touching
 * the headline, so the image is shown at 716px (scale 0.925, 774 x 0.925) and placed
 * again: `-end-[22px]` (70 x 0.925 would push the image past the viewport edge at
 * 1280px; 22px keeps it inside) and a top of 96px (604 - 549 x 0.925), which keeps the
 * 44px overhang and leaves >= 40px between the calendar and the text in both languages.
 * Stacked layouts (below xl) pull the same 44px up with a -44px bottom margin.
 */
export async function Hero(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.hero');

  return (
    <section data-testid="hero" className="relative z-10 flow-root bg-pc-ice xl:h-[560px]">
      <div className="absolute inset-0 overflow-hidden">
        <AngledShapes placement="hero" />
      </div>

      <div className="relative z-[1] mx-auto grid w-full max-w-[1288px] grid-cols-[minmax(0,1fr)] px-[16px] pt-[36px] sm:px-[24px] sm:pt-[56px] xl:h-full xl:grid-cols-[480px_1fr] xl:items-center xl:gap-[70px] xl:py-0">
        <div>
          <h1 className="m-0 text-[34px] font-bold leading-[1.14] tracking-[-0.012em] text-pc-plum [text-wrap:balance] sm:text-[44px] xl:text-[52px] xl:leading-[1.12]">
            {t('titleLine1')}
            <br />
            {t('titleLine2')}
          </h1>
          <p className="mx-0 mb-0 mt-[14px] max-w-[640px] text-[16px] leading-[1.62] sm:text-[17px] sm:leading-[1.65] xl:mt-[22px] xl:max-w-none">
            {t.rich('lead', RICH_TEXT_TAGS)}
          </p>
          <a
            href="#features"
            className="mt-[22px] inline-flex h-[46px] items-center rounded-[6px] border-[1.5px] border-solid border-pc-crimson bg-white px-[22px] text-[15.5px] font-medium text-pc-crimson no-underline transition-colors duration-[220ms] hover:bg-pc-crimson hover:text-white xl:mt-[28px]"
          >
            {t('allCapabilities')}
          </a>
        </div>

        <div className="relative xl:h-full">
          <div className="relative mt-[32px] -mb-[44px] flex justify-center xl:absolute xl:-end-[22px] xl:top-[96px] xl:m-0 xl:block xl:w-[716px] min-[1380px]:-end-[70px] min-[1380px]:top-[55px] min-[1380px]:w-[774px]">
            <HeroCalendar alt={t('calendarAlt')} />
          </div>
        </div>
      </div>
    </section>
  );
}
