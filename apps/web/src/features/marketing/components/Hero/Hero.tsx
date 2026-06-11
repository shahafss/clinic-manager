import { getTranslations } from 'next-intl/server';

import { FadeInOnScroll } from '@/components/FadeInOnScroll/FadeInOnScroll';

import { HeroComposition } from './HeroComposition';
import { HeroCta } from './HeroCta';

export async function Hero(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.hero');

  return (
    <section
      className="relative overflow-hidden bg-[var(--color-bone)] border-b border-b-[var(--color-line-soft)]"
      data-testid="hero"
    >
      {/* Decorative background */}
      <div className="absolute inset-[-20%_-10%] z-0 pointer-events-none" aria-hidden="true">
        {/* Blob A — warm coral top-end */}
        <div
          className="absolute rounded-full blur-[40px]"
          style={{
            insetBlockStart: '4%',
            insetInlineEnd: '-4%',
            inlineSize: '36rem',
            blockSize: '36rem',
            background: 'radial-gradient(circle, rgb(184 111 79 / 0.16), transparent 65%)',
          }}
        />
        {/* Blob B — teal bottom-start */}
        <div
          className="absolute rounded-full blur-[40px]"
          style={{
            insetBlockEnd: '-10%',
            insetInlineStart: '-8%',
            inlineSize: '32rem',
            blockSize: '32rem',
            background: 'radial-gradient(circle, rgb(94 143 137 / 0.18), transparent 65%)',
          }}
        />
        {/* Subtle dot grid */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(rgb(31 42 51 / 0.035) 1px, transparent 1px), linear-gradient(90deg, rgb(31 42 51 / 0.035) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-[1] max-w-[85rem] mx-auto py-24 px-6 grid [grid-template-columns:minmax(0,1.05fr)_minmax(0,1fr)] gap-[4.5rem] items-center max-lg:[grid-template-columns:1fr] max-lg:py-12 max-lg:gap-12">
        {/* Copy column */}
        <div className="flex flex-col">
          <FadeInOnScroll className="mb-5">
            <span className="inline-flex items-center gap-3 text-[0.6875rem] font-medium tracking-[0.16em] uppercase text-[var(--color-slate-500)]">
              <span
                className="inline-block bg-clay"
                style={{ inlineSize: '1.75rem', blockSize: '1px' }}
                aria-hidden="true"
              />
              {t('eyebrow')}
            </span>
          </FadeInOnScroll>

          <FadeInOnScroll as="div" delayMs={80}>
            <h1 className="m-0 mb-5 font-display font-medium text-[clamp(3rem,6vw,5.5rem)] leading-[0.98] tracking-[-0.035em] text-ink [text-wrap:balance]">
              {t.rich('tagline', {
                accent: (chunks) => (
                  <em className="font-[var(--font-serif),Georgia,serif] font-normal not-italic text-clay tracking-[-0.02em] text-[1.08em]">
                    {chunks}
                  </em>
                ),
              })}
            </h1>
          </FadeInOnScroll>

          <FadeInOnScroll as="div" delayMs={160}>
            <p className="m-0 mb-6 text-[1.15rem] leading-[1.55] text-[var(--color-slate-700)] max-w-[32em] [text-wrap:pretty] max-lg:text-base">
              {t('subcopy')}
            </p>
          </FadeInOnScroll>

          <FadeInOnScroll as="div" delayMs={240} className="flex flex-wrap gap-3 mb-6">
            <HeroCta />
          </FadeInOnScroll>

          <FadeInOnScroll as="div" delayMs={320} className="block">
            <div
              className="flex items-center gap-4 text-[var(--color-slate-500)] text-sm flex-wrap"
              data-testid="hero-proof"
            >
              <span
                className="inline-flex items-center gap-[3px] text-clay whitespace-nowrap"
                data-testid="hero-proof-rating"
                aria-label={t('proof.rating')}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg
                    key={i}
                    viewBox="0 0 24 24"
                    width="13"
                    height="13"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2l2.2 6.7H21l-5.5 4 2.1 6.5L12 15.4 6.4 19.2l2.1-6.5L3 8.7h6.8z" />
                  </svg>
                ))}
                <span className="font-medium text-ink ms-2">{t('proof.rating')}</span>
              </span>
              <span
                className="inline-block bg-[var(--color-line)] flex-none"
                style={{ inlineSize: '1px', blockSize: '1.375rem' }}
                aria-hidden="true"
              />
              <span className="max-w-[22em] leading-[1.45]" data-testid="hero-proof-cities">
                {t.rich('proof.cities', {
                  em: (chunks) => (
                    <em className="text-ink font-[var(--font-serif),Georgia,serif] italic text-[1.06em]">
                      {chunks}
                    </em>
                  ),
                })}
              </span>
            </div>
          </FadeInOnScroll>
        </div>

        {/* Visual column */}
        <FadeInOnScroll
          as="div"
          delayMs={120}
          className="relative min-h-[32rem] max-lg:min-h-[28rem]"
        >
          <HeroComposition />
        </FadeInOnScroll>
      </div>
    </section>
  );
}
