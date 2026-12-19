'use client';

import { greetingPeriod, splitFullName, todayAgendaRows } from '@clinic/utils/dashboard';
import { nowDatetimeLocalValue } from '@clinic/utils/date';
import { useFormatter, useNow, useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useState, type JSX } from 'react';

import { Button } from '@/components/ui/Button/Button';
import { ButtonLink } from '@/components/ui/ButtonLink/ButtonLink';
import { Icon } from '@/components/ui/Icon/Icon';
import { useCreateAppointment } from '@/features/appointments/api/useAppointments';
import type { AppointmentModalProps } from '@/features/appointments/components/AppointmentModal/AppointmentModal';
import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { useMounted } from '@/lib/useMounted';

import { useDashboardAgenda } from '../hooks/useDashboardAgenda';
import { GREETING_NO_NAME_KEYS, GREETING_WITH_NAME_KEYS } from '../greetingKeys';

const AppointmentModal = dynamic(
  () =>
    import('@/features/appointments/components/AppointmentModal/AppointmentModal').then(
      (module) => module.AppointmentModal,
    ),
  { ssr: false },
);

export function DashboardHeading(): JSX.Element {
  const t = useTranslations('dashboard');
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const mounted = useMounted();
  const { data: user } = useCurrentUser();
  const { data: agenda } = useDashboardAgenda();
  const createAppointment = useCreateAppointment();

  // The start of the open "new appointment" dialog, taken when it was opened; null = closed.
  const [newStartsAt, setNewStartsAt] = useState<string | null>(null);

  const firstName = splitFullName(user?.fullName ?? '').firstName;
  const greetingKeys = firstName === '' ? GREETING_NO_NAME_KEYS : GREETING_WITH_NAME_KEYS;
  const greeting = t(greetingKeys[mounted ? greetingPeriod(now) : 'generic'], { name: firstName });
  const date = mounted
    ? format.dateTime(now, { weekday: 'long', day: 'numeric', month: 'long' })
    : '';
  const todayCount = agenda ? todayAgendaRows(agenda.items).length : null;

  const handleCreateAppointment: AppointmentModalProps['onSubmit'] = async (values) => {
    await createAppointment.mutateAsync(values);
    setNewStartsAt(null);
  };

  return (
    <>
      <div
        data-testid="dashboard-hero"
        className="mb-[20px] flex items-center gap-[14px] max-[640px]:flex-col max-[640px]:items-stretch"
      >
        <div className="min-w-0">
          <h1
            title={greeting}
            className="m-0 truncate text-[26px] font-bold text-pc-plum max-[640px]:text-[22px]"
          >
            {greeting}
          </h1>
          <p className="m-0 mt-[4px] min-h-[22px] text-[14.5px] text-pc-quiet">
            <span>{date}</span>
            {date !== '' && todayCount !== null ? ' · ' : null}
            {todayCount === null ? null : (
              <span>{t('heading.todayCount', { count: todayCount })}</span>
            )}
          </p>
        </div>
        <div className="ms-auto flex gap-[10px] max-[640px]:ms-0">
          <ButtonLink
            href="/patients/new"
            variant="secondary"
            data-testid="qa-add-patient"
            className="max-[640px]:flex-1 max-[640px]:!px-[10px]"
          >
            <Icon name="user" size={16} aria-hidden="true" />
            {t('quickActions.addPatient')}
          </ButtonLink>
          <Button
            variant="primary"
            data-testid="qa-new-appointment"
            className="max-[640px]:order-first max-[640px]:flex-1 max-[640px]:!px-[10px]"
            onClick={() => setNewStartsAt(nowDatetimeLocalValue())}
          >
            <Icon name="plus" size={16} aria-hidden="true" />
            {t('quickActions.newAppointment')}
          </Button>
        </div>
      </div>
      {newStartsAt === null ? null : (
        <AppointmentModal
          mode="create"
          initialStartsAt={newStartsAt}
          onSubmit={handleCreateAppointment}
          onClose={() => setNewStartsAt(null)}
        />
      )}
    </>
  );
}
