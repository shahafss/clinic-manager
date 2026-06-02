'use client';

import { useTranslations } from 'next-intl';

import { Avatar } from '../atoms/Avatar';
import styles from './ActionGroup.module.css';

export interface ActionGroupItem {
  id: string;
  primary: string;
  meta: string;
  initials: string;
  ctaKey: string;
  onCta?: () => void;
}

interface ActionGroupProps {
  /** i18n key relative to the 'dashboard' namespace for the group label. */
  labelKey: string;
  /** CSS color token for the count badge accent. */
  tone: string;
  count: number;
  items: ActionGroupItem[];
}

export function ActionGroup({ labelKey, tone, count, items }: ActionGroupProps): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;

  return (
    <div className={styles.group}>
      {/* Labelled count header */}
      <div className={styles.header}>
        <span className={styles.label}>{t(labelKey)}</span>
        <span
          className={styles.badge}
          style={{ '--badge-color': tone } as React.CSSProperties & Record<string, string>}
        >
          {count}
        </span>
      </div>

      {/* Action rows */}
      {items.length === 0 ? (
        <p className={styles.empty}>—</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.row}>
              <Avatar initials={item.initials} size={32} />
              <div className={styles.text}>
                <span className={styles.primary}>{item.primary}</span>
                <span className={styles.meta}>{item.meta}</span>
              </div>
              <button type="button" className={styles.cta} onClick={item.onCta}>
                {t(item.ctaKey)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
