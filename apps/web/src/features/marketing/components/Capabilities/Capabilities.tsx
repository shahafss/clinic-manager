import { getTranslations } from 'next-intl/server';

import { CAPABILITY_KEYS } from '../../content';
import { RICH_TEXT_TAGS } from '../../richText';
import { AngledShapes } from '../AngledShapes/AngledShapes';
import { CapabilityCard } from './CapabilityCard';

import type { JSX } from 'react';

/** Six-card capabilities overview, the target of the "features" anchor. */
export async function Capabilities(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.capabilities');

  return (
    <section
      id="features"
      data-testid="section-capabilities"
      data-entrance="end"
      className="relative scroll-mt-[var(--pc-header-h)] overflow-clip bg-pc-ice pb-[64px] pt-[56px] lg:pb-[100px] lg:pt-[92px]"
    >
      <AngledShapes placement="capabilities" />
      <div className="relative mx-auto max-w-[1288px] px-[16px] text-center sm:px-[24px]">
        <h2 className="m-0 text-[28px] font-bold leading-[1.2] tracking-[-0.012em] text-pc-plum [text-wrap:balance] sm:text-[38px]">
          {t('title')}
        </h2>
        <p className="mx-auto mb-0 mt-[16px] max-w-[720px] text-[17px] leading-[1.65]">
          {t.rich('lead', RICH_TEXT_TAGS)}
        </p>
        <div
          data-entrance-stagger
          className="mt-[46px] grid grid-cols-1 gap-[22px] text-start sm:grid-cols-2 lg:grid-cols-3"
        >
          {CAPABILITY_KEYS.map(({ key, tint }) => (
            <CapabilityCard
              key={key}
              icon={key}
              tint={tint}
              title={t.rich(`items.${key}.title`, RICH_TEXT_TAGS)}
              body={t.rich(`items.${key}.body`, RICH_TEXT_TAGS)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
