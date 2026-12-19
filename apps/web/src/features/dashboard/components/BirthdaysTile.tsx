'use client';

import { birthdayRelative } from '@clinic/utils/dashboard';
import { isoToDate, todayIsoDateInTz } from '@clinic/utils/date';
import { patientAvatarTint } from '@clinic/utils/patient';
import { useFormatter, useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { InitialsAvatar } from '@/components/ui/Avatar/InitialsAvatar';
import { ComingSoon } from '@/components/ui/ComingSoon/ComingSoon';
import { CLINIC_TIME_ZONE } from '@/lib/clinicTimeZone';

import {
  DASHBOARD_LIST_CLASSES,
  DASHBOARD_ROW_AVATAR_CLASSES,
  DASHBOARD_ROW_CLASSES,
  DASHBOARD_ROW_LINE_CLASSES,
  DASHBOARD_ROW_NAME_CLASSES,
  DASHBOARD_ROW_NAME_TEXT_CLASSES,
  DASHBOARD_ROW_TEXT_CLASSES,
} from '../dashboardRowClasses';
import { useBirthdays } from '../hooks/useBirthdays';
import { ListTileSkeleton } from '../skeletons/ListTileSkeleton';
import { DashboardCard } from './DashboardCard';
import { TileError } from './TileError';

export function BirthdaysTile(): JSX.Element {
  const t = useTranslations('dashboard');
  const format = useFormatter();
  const { data, isPending, isError, refetch } = useBirthdays(7);

  if (isPending) {
    return <ListTileSkeleton title={t('birthdays.title')} data-testid="birthdays-skeleton" />;
  }

  const items = data?.items ?? [];
  const today = todayIsoDateInTz(CLINIC_TIME_ZONE);

  return (
    <DashboardCard
      title={t('birthdays.title')}
      data-testid="birthdays-tile"
      titleExtra={<span className="text-[13.5px] text-pc-quiet">{t('birthdays.sub')}</span>}
    >
      {isError ? (
        <TileError
          message={t('birthdays.errorRetry')}
          retryLabel={t('retry')}
          onRetry={() => refetch()}
        />
      ) : items.length === 0 ? (
        <div data-testid="birthdays-empty">
          <ComingSoon layout="section" icon="cake" body={t('birthdays.empty')} />
        </div>
      ) : (
        <ul aria-label={t('birthdays.title')} className={DASHBOARD_LIST_CLASSES}>
          {items.map((item) => {
            const relative = birthdayRelative(item.nextBirthday, today);
            return (
              <li key={item.patient.id} className={DASHBOARD_ROW_CLASSES}>
                <InitialsAvatar
                  name={item.patient.fullName}
                  tint={patientAvatarTint(item.patient.id)}
                  size="sm"
                  className={DASHBOARD_ROW_AVATAR_CLASSES}
                />
                <div className={DASHBOARD_ROW_TEXT_CLASSES}>
                  <span title={item.patient.fullName} className={DASHBOARD_ROW_NAME_CLASSES}>
                    <bdi className={DASHBOARD_ROW_NAME_TEXT_CLASSES}>{item.patient.fullName}</bdi>
                  </span>
                  <span className={DASHBOARD_ROW_LINE_CLASSES}>
                    {t('birthdays.turning', { age: item.turningAge })}
                  </span>
                </div>
                <span className="shrink-0 whitespace-nowrap text-[13.5px] text-pc-quiet">
                  {relative.kind === 'date'
                    ? format.dateTime(isoToDate(`${item.nextBirthday}T00:00:00`), {
                        month: 'short',
                        day: 'numeric',
                      })
                    : t(`birthdays.${relative.kind}`, { count: relative.days })}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardCard>
  );
}
