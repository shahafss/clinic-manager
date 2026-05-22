import { FEATURE_HIGHLIGHTS } from '../../content';
import { FeatureCard } from '../FeatureCard/FeatureCard';

import styles from './FeatureGrid.module.css';

export function FeatureGrid(): JSX.Element {
  return (
    <section className={styles.root} id="features" data-testid="feature-grid">
      <div className={styles.inner}>
        <h2 className={styles.heading}>Everything your clinic needs</h2>
        <div className={styles.grid}>
          {FEATURE_HIGHLIGHTS.map((feature) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
