'use client';

import { useState } from 'react';
import { useTranslations, useFormatter, useNow } from 'next-intl';

import { progressFraction, greetingPeriod } from '@clinic/utils/dashboard';
import { nowDatetimeLocalValue } from '@clinic/utils/date';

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
import styles from './DashboardHero.module.css';

function firstName(fullName: string | undefined): string {
  if (!fullName) return '';
  return fullName.trim().split(/\s+/)[0] ?? '';
}

export function DashboardHero(): JSX.Element {
  const t = useTranslations('dashboard');
  const format = useFormatter();
  const now = useNow();
  const { data: user } = useCurrentUser();
  const { data: agenda } = useDashboardAgenda();
  const createAppointment = useCreateAppointment();

  const [apptModalOpen, setApptModalOpen] = useState(false);

  const appointmentCount =
    agenda?.items.filter((item) => item.status !== 'CANCELLED' && item.status !== 'NO_SHOW')
      .length ?? 0;

  const weekdayDate = format.dateTime(now, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const name = firstName(user?.fullName);
  const period = greetingPeriod(now);
  const greeting =
    period === 'morning'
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
        className={`${styles.hero} cm-rise ${showRevenue ? styles.heroSplit : ''}`}
        data-testid="dashboard-hero"
      >
        {/* Decorative radial blob (CSS background, not inline) */}
        <span className={styles.blob} aria-hidden="true" />

        <div className={styles.content}>
          <p className={styles.date}>
            <Icon name="sun" size={15} stroke={1.9} aria-hidden />
            {weekdayDate}
          </p>

          <h1 className={`${styles.greeting} display`}>{greeting}</h1>

          <p className={styles.summary}>{t('hero.todaySummary', { count: appointmentCount })}</p>

          <div className={styles.actions}>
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
          <div className={styles.revenuePanel}>
            <ComingSoonOverlay />

            <ProgressRing
              value={actual}
              max={expected}
              size={108}
              thickness={12}
              trackColor="rgba(255,255,255,.7)"
            >
              <span className={`${styles.revPct} cm-num`}>{revenuePct}%</span>
              <span className={styles.revPctSub}>{t('revenue.toGoal')}</span>
            </ProgressRing>

            <div className={styles.revDetail}>
              <div className={styles.revHead}>
                <span className={styles.revKicker}>{t('revenue.monthly')}</span>
                <Delta value={delta} />
              </div>
              <div className={`${styles.revAmount} cm-num`}>
                {currency}
                {format.number(actual)}
              </div>
              <p className={styles.revExpected}>
                {t('revenue.ofExpected', { amount: `${currency}${format.number(expected)}` })}
              </p>
              <div className={styles.revSpark}>
                <Sparkline data={[...spark]} color="var(--clay)" width={210} height={34} />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Create-appointment modal — the exact same component used on the Calendar
          page, opened in-place from the dashboard (no navigation). Rendered
          outside the hero <section> because that section has overflow:hidden +
          a transform (cm-rise), which would otherwise clip the fixed overlay. */}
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
