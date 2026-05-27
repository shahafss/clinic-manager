import { getTranslations } from 'next-intl/server';

import styles from './HeroComposition.module.css';

const ROW_INDICES = ['0', '1', '2', '3'] as const;
const ROW_STATUS_TONE: Record<string, 'teal' | 'ink' | 'mute'> = {
  '0': 'teal',
  '1': 'ink',
  '2': 'mute',
  '3': 'teal',
};
const ROW_INITIAL_TONE: Record<string, 1 | 2 | 3 | 4> = {
  '0': 1,
  '1': 2,
  '2': 3,
  '3': 4,
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

export async function HeroComposition(): Promise<JSX.Element> {
  const t = await getTranslations('marketing.hero.composition');

  return (
    <div className={styles.root} data-testid="hero-composition">
      <article className={styles.schedule} data-testid="hero-composition-schedule">
        <header className={styles.scheduleHead}>
          <div>
            <div className={styles.eyebrow}>{t('todayLabel')}</div>
            <div className={styles.scheduleTitle}>{t('today')}</div>
          </div>
          <div className={styles.count} aria-label={t('countSuffix')}>
            4
          </div>
        </header>
        <ul className={styles.list}>
          {ROW_INDICES.map((idx) => {
            const tone = ROW_STATUS_TONE[idx]!;
            const initialTone = ROW_INITIAL_TONE[idx]!;
            const name = t(`rows.${idx}.name`);
            return (
              <li key={idx} className={`${styles.row} ${idx === '1' ? styles.rowOn : ''}`}>
                <span className={styles.time}>{t(`rows.${idx}.time`)}</span>
                <span className={styles.rowMid}>
                  <span
                    className={`${styles.avatar} ${styles[`avatar${initialTone}`]}`}
                    aria-hidden="true"
                  >
                    {initials(name)}
                  </span>
                  <span className={styles.rowText}>
                    <span className={styles.rowName}>{name}</span>
                    <span className={styles.rowSub}>{t(`rows.${idx}.subtitle`)}</span>
                  </span>
                </span>
                <span className={`${styles.pill} ${styles[`pill_${tone}`]}`}>
                  {t(`rows.${idx}.status`)}
                </span>
              </li>
            );
          })}
        </ul>
      </article>

      <aside
        className={styles.soap}
        data-testid="hero-composition-soap"
        aria-label={t('soap.eyebrow')}
      >
        <header className={styles.soapHead}>
          <span className={styles.soapEye}>{t('soap.eyebrow')}</span>
          <span className={styles.soapDate}>{t('soap.date')}</span>
        </header>
        <p className={styles.soapLine}>
          <b>S.</b> {t('soap.subjective')}
        </p>
        <p className={styles.soapLine}>
          <b>O.</b> {t('soap.objective')}
        </p>
        <footer className={styles.soapFoot}>
          <span className={styles.lockDot} aria-hidden="true" />
          {t('soap.foot')}
        </footer>
      </aside>

      <div className={styles.seal} aria-hidden="true">
        <svg viewBox="0 0 80 80" width="100%" height="100%">
          <defs>
            <path id="hcSealCircle" d="M40,40 m-30,0 a30,30 0 1,1 60,0 a30,30 0 1,1 -60,0" />
          </defs>
          <text
            fontSize="7.6"
            fontFamily="var(--font-sans-display), sans-serif"
            fontWeight="500"
            letterSpacing="3.4"
            fill="var(--color-ink)"
          >
            <textPath href="#hcSealCircle" startOffset="0">
              {t('seal')}
            </textPath>
          </text>
          <g transform="translate(40 40)">
            <circle r="13" fill="var(--color-clay)" />
            <path
              d="M-5 0 L-1.5 4 L6 -4.5"
              stroke="var(--color-bone-soft)"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>

      <div className={styles.reminder} aria-label={t('reminder.title')}>
        <span className={styles.reminderDot} aria-hidden="true" />
        <span className={styles.reminderText}>
          <span className={styles.reminderTitle}>{t('reminder.title')}</span>
          <span className={styles.reminderSub}>{t('reminder.subtitle')}</span>
        </span>
      </div>
    </div>
  );
}
