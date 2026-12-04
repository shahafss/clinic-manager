'use client';

import { useState, type JSX } from 'react';
import { useTranslations, useFormatter, useNow } from 'next-intl';
import clsx from 'clsx';

import { progressFraction, greetingPeriod } from '@clinic/utils/dashboard';
import { nowDatetimeLocalValue } from '@clinic/utils/date';

import { useMounted } from '@/lib/useMounted';
import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { useCreateAppointment } from '@/features/appointments/api/useAppointments';
import { AppointmentModal } from '@/features/appointments/components/AppointmentModal/AppointmentModal';
import { useDashboardAgenda } from '../hooks/useDashboardAgenda';
import { Icon } from '../atoms/Icon';
import { Delta } from '../atoms/Delta';
import { QuickActionButton } from './QuickActionButton';
import { ProgressRing } from './charts/ProgressRing';
import { Sparkline } from './charts/Sparkline';
import { ComingSoonOverlay } from './ComingSoonOverlay';
import { enabledDashboardWidgets } from '../widgetConfig';
import { PLACEHOLDER_REVENUE } from '../placeholderData';

function firstName(fullName: string | undefined): string {
  if (!fullName) return '';
  return fullName.trim().split(/\s+/)[0] ?? '';
}

export function DashboardHero(): JSX.Element {
  const t = useTranslations('dashboard');
  const format = useFormatter();
  const now = useNow();
  const mounted = useMounted();
  const { data: user } = useCurrentUser();
  const { data: agenda } = useDashboardAgenda();
  const createAppointment = useCreateAppointment();

  const [apptModalOpen, setApptModalOpen] = useState(false);

  const appointmentCount =
    agenda?.items.filter((item) => item.status !== 'CANCELLED' && item.status !== 'NO_SHOW')
      .length ?? 0;

  // The weekday label and the morning/afternoon greeting depend on the user's
  // local timezone and current time, which the UTC server cannot know — so they
  // would render different text on the server vs the client and trip a React
  // hydration mismatch (#422/#425). Defer both to the client: render a stable,
  // deterministic fallback for the first (hydrating) render, then the real
  // time-local value once mounted.
  const weekdayDate = mounted
    ? format.dateTime(now, { weekday: 'long', day: 'numeric', month: 'long' })
    : '';

  const name = firstName(user?.fullName);
  const period = greetingPeriod(now);
  const greeting = !mounted
    ? t('hero.greetingGeneric', { name })
    : period === 'morning'
      ? t('hero.greetingMorning', { name })
      : period === 'afternoon'
        ? t('hero.greetingAfternoon', { name })
        : period === 'evening'
          ? t('hero.greetingEvening', { name })
          : t('hero.greetingNight', { name });

  const showRevenue = enabledDashboardWidgets.has('revenue');
  const { actual, expected, delta, spark, currency } = PLACEHOLDER_REVENUE;
  const revenuePct = Math.round(progressFraction(actual, expected) * 100);

  function handleCreateAppointment(values: {
    patientId: string;
    treatmentTypeId: string;
    startsAt: string;
    durationMin: number;
    notes?: string;
    recurrence?: string;
  }): void {
    createAppointment.mutate(values, {
      onSuccess: () => setApptModalOpen(false),
    });
  }

  return (
    <>
      <section
        className={clsx(
          'cm-rise relative overflow-hidden',
          'bg-[linear-gradient(120deg,var(--sand-soft)_0%,var(--terra-soft)_55%,#f6e9df_100%)]',
          'border border-line-2 rounded-xl',
          'py-[26px] px-[30px] max-[900px]:py-[22px] max-[900px]:px-5',
          showRevenue &&
            'grid [grid-template-columns:1.25fr_1fr] gap-7 items-center max-[900px]:[grid-template-columns:1fr] max-[900px]:gap-6',
        )}
        data-testid="dashboard-hero"
      >
        {/* Decorative radial blob */}
        <span
          className="absolute top-[-60px] end-[-40px] w-[220px] h-[220px] rounded-full bg-[radial-gradient(circle,rgba(201,123,90,0.16),transparent_70%)] pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-[1] max-w-[540px]">
          <p className="flex items-center gap-[7px] text-[13px] font-bold text-clay m-0">
            <Icon name="sun" size={15} stroke={1.9} aria-hidden />
            {weekdayDate}
          </p>

          <h1 className="display text-[34px] font-bold text-ink mt-[7px] mb-0 leading-[1.05] max-[900px]:text-[27px]">
            {greeting}
          </h1>

          <p className="text-[14.5px] text-ink-2 mt-2 mb-0 leading-[1.5]">
            {t('hero.todaySummary', { count: appointmentCount })}
          </p>

          <div className="flex flex-wrap gap-[11px] mt-[18px]">
            <QuickActionButton
              icon="plus"
              labelKey="quickActions.newAppointment"
              onClick={() => setApptModalOpen(true)}
              primary
              testId="qa-new-appointment"
            />
            <QuickActionButton
              icon="userplus"
              labelKey="quickActions.addPatient"
              href="/patients/new"
              testId="qa-add-patient"
            />
          </div>
        </div>

        {/* Monthly Revenue feature panel — placeholder data behind a Coming Soon
            overlay (no M8 revenue endpoint yet; FR-110, D1). */}
        {showRevenue && (
          <div className="relative z-[1] flex items-center gap-[22px] flex-wrap bg-[rgba(255,255,255,0.62)] border border-[rgba(255,255,255,0.8)] rounded-lg py-6 px-7 backdrop-blur-sm">
            <ComingSoonOverlay />

            <ProgressRing
              value={actual}
              max={expected}
              size={108}
              thickness={12}
              trackColor="rgba(255,255,255,.7)"
            >
              <span className="cm-num text-[24px] font-bold text-ink leading-none">
                {revenuePct}%
              </span>
              <span className="text-[10.5px] font-semibold text-ink-2">{t('revenue.toGoal')}</span>
            </ProgressRing>

            <div className="flex-1 min-w-[150px]">
              <div className="flex justify-between items-center gap-2">
                <span className="text-[12px] font-bold tracking-[0.06em] uppercase text-ink-3">
                  {t('revenue.monthly')}
                </span>
                <Delta value={delta} />
              </div>
              <div className="cm-num text-[34px] font-bold text-ink leading-[1.05] mt-2">
                {currency}
                {format.number(actual)}
              </div>
              <p className="text-[13px] text-ink-2 mt-[5px] mb-0">
                {t('revenue.ofExpected', { amount: `${currency}${format.number(expected)}` })}
              </p>
              <div className="mt-3">
                <Sparkline data={[...spark]} color="var(--clay)" width={210} height={34} />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Create-appointment modal — rendered outside the hero <section> because
          that section has overflow:hidden + a transform (cm-rise), which would
          otherwise clip the fixed overlay. */}
      {apptModalOpen && (
        <AppointmentModal
          mode="create"
          initialStartsAt={nowDatetimeLocalValue()}
          onSubmit={handleCreateAppointment}
          onClose={() => setApptModalOpen(false)}
        />
      )}
    </>
  );
}
