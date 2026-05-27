import { getTranslations } from 'next-intl/server';

import { FadeInOnScroll } from '@/components/FadeInOnScroll/FadeInOnScroll';

import { HeroComposition } from './HeroComposition';
import { HeroCta } from './HeroCta';

import styles from './Hero.module.css';

export async function Hero(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.hero');

  return (
    <section className={styles.root} data-testid="hero">
      <div className={styles.bg} aria-hidden="true">
        <div className={styles.blobA} />
        <div className={styles.blobB} />
        <div className={styles.grid} />
      </div>

      <div className={styles.inner}>
        <div className={styles.copy}>
          <FadeInOnScroll className={styles.eyebrowWrap}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowLine} aria-hidden="true" />
              {t('eyebrow')}
            </span>
          </FadeInOnScroll>

          <FadeInOnScroll as="div" delayMs={80}>
            <h1 className={styles.headline}>
              {t.rich('tagline', {
                accent: (chunks) => <em className={styles.serif}>{chunks}</em>,
              })}
            </h1>
          </FadeInOnScroll>

          <FadeInOnScroll as="div" delayMs={160}>
            <p className={styles.subcopy}>{t('subcopy')}</p>
          </FadeInOnScroll>

          <FadeInOnScroll as="div" delayMs={240} className={styles.ctas}>
            <HeroCta />
          </FadeInOnScroll>

          <FadeInOnScroll as="div" delayMs={320} className={styles.proof}>
            <div className={styles.proofInner} data-testid="hero-proof">
              <span
                className={styles.proofRating}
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
                <span className={styles.proofRatingText}>{t('proof.rating')}</span>
              </span>
              <span className={styles.proofDiv} aria-hidden="true" />
              <span className={styles.proofText} data-testid="hero-proof-cities">
                {t.rich('proof.cities', {
                  em: (chunks) => <em className={styles.serif}>{chunks}</em>,
                })}
              </span>
            </div>
          </FadeInOnScroll>
        </div>

        <FadeInOnScroll as="div" delayMs={120} className={styles.visual}>
          <HeroComposition />
        </FadeInOnScroll>
      </div>
    </section>
  );
}
