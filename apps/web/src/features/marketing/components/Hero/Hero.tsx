import { HERO_HEADLINE, HERO_SUBCOPY } from '../../content';
import { HeroCta } from './HeroCta';

import styles from './Hero.module.css';

export function Hero(): JSX.Element {
  return (
    <section className={styles.root} data-testid="hero">
      <div className={styles.blob} aria-hidden="true" />
      <div className={styles.content}>
        <h1 className={styles.headline}>{HERO_HEADLINE}</h1>
        <p className={styles.subcopy}>{HERO_SUBCOPY}</p>
        <div className={styles.cta}>
          <HeroCta />
        </div>
      </div>
    </section>
  );
}
