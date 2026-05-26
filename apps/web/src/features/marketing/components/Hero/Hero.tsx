import { getTranslations } from 'next-intl/server';

import { HeroCta } from './HeroCta';

import styles from './Hero.module.css';

export async function Hero(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.hero');

  return (
    <section className={styles.root} data-testid="hero">
      <div className={styles.blob} aria-hidden="true" />
      <div className={styles.content}>
        <h1 className={styles.headline}>{t('headline')}</h1>
        <p className={styles.subcopy}>{t('subcopy')}</p>
        <div className={styles.cta}>
          <HeroCta />
        </div>
      </div>
    </section>
  );
}
