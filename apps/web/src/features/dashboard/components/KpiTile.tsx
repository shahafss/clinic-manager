'use client';

import { useTranslations, useFormatter } from 'next-intl';

import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import { useCountUp } from '../hooks/useCountUp';
import { KpiTileSkeleton } from '../skeletons/KpiTileSkeleton';
import { SectionHead } from './SectionHead';
import styles from './KpiTile.module.css';

type KpiWidget = 'activePatients' | 'treatments';

interface KpiTileVM {
  valueLabelKey: string;
  iconKey: 'users' | 'calendar';
  value: number;
  secondary?: { labelKey: string; value: number };
}

function deriveVM(
  widget: KpiWidget,
  activePatients: number,
  appointmentsThisWeek: number,
  appointmentsThisMonth: number,
): KpiTileVM {
  switch (widget) {
    case 'activePatients':
      return {
        valueLabelKey: 'activePatients.title',
        iconKey: 'users',
        value: activePatients,
      };
    case 'treatments':
      return {
        valueLabelKey: 'treatments.title',
        iconKey: 'calendar',
        value: appointmentsThisWeek,
        secondary: {
          labelKey: 'treatments.secondary',
          value: appointmentsThisMonth,
        },
      };
  }
}

interface KpiTileProps {
  widget: KpiWidget;
}

function KpiCount({ target }: { target: number }): JSX.Element {
  const display = useCountUp(target, { duration: 1100, delay: 200 });
  return <>{display}</>;
}

export function KpiTile({ widget }: KpiTileProps): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;
  const format = useFormatter();
  const { data, isPending, isError, refetch } = useDashboardMetrics();

  if (isPending) {
    return <KpiTileSkeleton />;
  }

  if (isError || !data) {
    return (
      <div
        className={`${styles.tile} ${styles.errorState}`}
        role="alert"
        data-testid={`kpi-error-${widget}`}
      >
        <p className={styles.errorMsg}>{t('errorRetry')}</p>
        <button
          type="button"
          className={styles.retryBtn}
          data-testid={`kpi-retry-${widget}`}
          onClick={() => refetch()}
        >
          {t('retry')}
        </button>
      </div>
    );
  }

  const vm = deriveVM(
    widget,
    data.activePatients,
    data.appointmentsThisWeek,
    data.appointmentsThisMonth,
  );

  return (
    <section className={`${styles.tile} cm-rise`} data-testid={`kpi-tile-${widget}`}>
      <SectionHead titleKey={vm.valueLabelKey} icon={vm.iconKey} />

      <div className={`${styles.count} cm-num`}>
        <KpiCount target={vm.value} />
      </div>

      {vm.secondary && (
        <p className={styles.secondary}>
          <span className={`${styles.secondaryValue} cm-num`}>
            {format.number(vm.secondary.value)}
          </span>{' '}
          <span className={styles.secondaryLabel}>{t(vm.secondary.labelKey)}</span>
        </p>
      )}
    </section>
  );
}
