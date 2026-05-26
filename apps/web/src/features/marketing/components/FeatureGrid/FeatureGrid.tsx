import { getTranslations } from 'next-intl/server';

import { FEATURE_ENTRIES } from '../../content';
import { FeatureCard } from '../FeatureCard/FeatureCard';

import styles from './FeatureGrid.module.css';

export async function FeatureGrid(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.features');

  return (
    <section className={styles.root} id="features" data-testid="feature-grid">
      <div className={styles.inner}>
        <h2 className={styles.heading}>{t('title')}</h2>
        <div className={styles.grid}>
          {FEATURE_ENTRIES.map(({ icon, key }) => (
            <FeatureCard
              key={key}
              icon={icon}
              title={t(`${key}.title`)}
              description={t(`${key}.description`)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
