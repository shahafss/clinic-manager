import { getTranslations } from 'next-intl/server';

import { FadeInOnScroll } from '@/components/FadeInOnScroll/FadeInOnScroll';

import { FEATURE_ENTRIES } from '../../content';
import { FeatureCard } from '../FeatureCard/FeatureCard';

import styles from './FeatureGrid.module.css';

export async function FeatureGrid(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.features');

  return (
    <section className={styles.root} id="features" data-testid="feature-grid">
      <div className={styles.inner}>
        <FadeInOnScroll as="div" className={styles.headWrap}>
          <h2 className={styles.heading}>{t('title')}</h2>
        </FadeInOnScroll>
        <div className={styles.grid}>
          {FEATURE_ENTRIES.map(({ icon, key, n, wide }, i) => (
            <FadeInOnScroll
              key={key}
              as="div"
              delayMs={(i % 3) * 80}
              className={wide ? styles.cellWide : styles.cell}
            >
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
