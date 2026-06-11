import { getTranslations } from 'next-intl/server';

import { FadeInOnScroll } from '@/components/FadeInOnScroll/FadeInOnScroll';

import { FEATURE_ENTRIES } from '../../content';
import { FeatureCard } from '../FeatureCard/FeatureCard';

export async function FeatureGrid(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.features');

  return (
    <section
      className="bg-[var(--color-bone)] py-[7.5rem] px-6 max-lg:py-16 max-lg:px-4"
      id="features"
      data-testid="feature-grid"
    >
      <div className="max-w-[85rem] mx-auto">
        <FadeInOnScroll as="div" className="max-w-[55rem] mx-auto mb-8 px-0">
          <h2 className="text-center font-display font-medium text-[clamp(2.25rem,4.5vw,3.5rem)] tracking-[-0.03em] text-ink m-0 leading-[1.02] [text-wrap:balance]">
            {t('title')}
          </h2>
        </FadeInOnScroll>
        <div className="grid [grid-template-columns:repeat(3,minmax(0,1fr))] gap-4 max-lg:[grid-template-columns:repeat(2,minmax(0,1fr))] max-sm:[grid-template-columns:1fr]">
          {FEATURE_ENTRIES.map(({ icon, key, n, wide }, i) => (
            <FadeInOnScroll key={key} as="div" delayMs={(i % 3) * 80} className="contents">
              <FeatureCard
                icon={icon}
                n={n}
                tag={t(`${key}.tag`)}
                title={t(`${key}.title`)}
                description={t(`${key}.description`)}
                cardCta={t('cardCta')}
                wide={wide ?? false}
              />
            </FadeInOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
