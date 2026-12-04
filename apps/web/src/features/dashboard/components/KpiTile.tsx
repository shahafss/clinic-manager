'use client';
import { useTranslations, useFormatter } from 'next-intl';

import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import { useCountUp } from '../hooks/useCountUp';
import { KpiTileSkeleton } from '../skeletons/KpiTileSkeleton';
import { SectionHead } from './SectionHead';

import type { JSX } from 'react';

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
        className="bg-surface rounded-lg p-7 shadow-sm flex flex-col gap-1 items-center justify-center text-center"
        role="alert"
        data-testid={`kpi-error-${widget}`}
      >
        <p className="text-sm text-ink-2 m-0 mb-[10px]">{t('errorRetry')}</p>
        <button
          type="button"
          className="text-sm font-semibold text-terra bg-terra-soft border-none rounded-pill py-[6px] px-4 cursor-pointer transition-colors duration-[150ms] ease-linear hover:bg-[color-mix(in_srgb,var(--terra)_18%,white)] focus-visible:outline-2 focus-visible:outline focus-visible:outline-terra focus-visible:outline-offset-2"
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
    <section
      className="cm-rise bg-surface rounded-lg p-7 shadow-sm flex flex-col gap-1"
      data-testid={`kpi-tile-${widget}`}
    >
      <SectionHead titleKey={vm.valueLabelKey} icon={vm.iconKey} />

      <div className="cm-num text-[42px] font-extrabold text-ink leading-none tracking-[-0.04em] my-1 mb-2">
        <KpiCount target={vm.value} />
      </div>

      {vm.secondary && (
        <p className="flex items-baseline gap-[5px] m-0">
          <span className="cm-num text-[16px] font-bold text-ink">
            {format.number(vm.secondary.value)}
          </span>{' '}
          <span className="text-sm text-ink-3">{t(vm.secondary.labelKey)}</span>
        </p>
      )}
    </section>
  );
}
