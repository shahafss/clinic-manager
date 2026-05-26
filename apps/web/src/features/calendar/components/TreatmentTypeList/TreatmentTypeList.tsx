'use client';

import { type schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';

import styles from './TreatmentTypeList.module.css';

export interface TreatmentTypeListProps {
  treatmentTypes: schemas.TreatmentTypeResponse[];
  onDeactivate?: (id: string) => void;
}

export function TreatmentTypeList({ treatmentTypes, onDeactivate }: TreatmentTypeListProps) {
  const t = useTranslations('treatmentTypes.list');

  if (treatmentTypes.length === 0) {
    return <p className={styles.empty}>{t('empty')}</p>;
  }

  return (
    <ul className={styles.list} data-cy="treatment-type-list">
      {treatmentTypes.map((tt) => (
        <li key={tt.id} className={styles.item} data-cy="treatment-type-row">
          <span
            className={styles.swatch}
            style={{ backgroundColor: tt.colorHex }}
            aria-hidden="true"
          />
          <div className={styles.details}>
            <span className={styles.name}>{tt.name}</span>
            <span className={styles.meta}>
              {tt.defaultDurationMin} {t('minutesUnit')}
              {tt.defaultPriceCents != null && ` · ₪${(tt.defaultPriceCents / 100).toFixed(0)}`}
            </span>
          </div>
          {!tt.isActive && <span className={styles.badge}>{t('inactive')}</span>}
          {tt.isActive && onDeactivate && (
            <button
              type="button"
              className={styles.deactivateBtn}
              onClick={() => onDeactivate(tt.id)}
              data-cy="treatment-type-deactivate"
            >
              {t('deactivate')}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
