'use client';

import { useTranslations } from 'next-intl';

import type { IconName } from '../atoms/Icon';
import { Icon } from '../atoms/Icon';
import styles from './SectionHead.module.css';

interface SectionHeadProps {
  /** i18n key relative to the 'dashboard' namespace, e.g. 'agenda.title' */
  titleKey: string;
  /** Optional subtitle key */
  subKey?: string;
  icon: IconName;
  /** Optional trailing action button key */
  actionKey?: string;
  onAction?: () => void;
}

export function SectionHead({
  titleKey,
  subKey,
  icon,
  actionKey,
  onAction,
}: SectionHeadProps): JSX.Element {
  // Dynamic key access — keys are validated against message files at build time
  // for literal usages; string-variable access is intentional here.
  const t = useTranslations('dashboard') as unknown as (key: string) => string;

  return (
    <div className={styles.head}>
      <div className={styles.leading}>
        <span className={styles.iconWrap}>
          <Icon name={icon} size={18} stroke={1.8} aria-hidden />
        </span>
        <div className={styles.text}>
          <h2 className={`${styles.title} cm-num`}>{t(titleKey)}</h2>
          {subKey && <p className={styles.sub}>{t(subKey)}</p>}
        </div>
      </div>

      {actionKey && onAction && (
        <button type="button" className={styles.action} onClick={onAction}>
          {t(actionKey)}
        </button>
      )}
    </div>
  );
}
