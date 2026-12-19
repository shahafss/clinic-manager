'use client';

import { patientAvatarTint } from '@clinic/utils/patient';
import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { InitialsAvatar } from '@/components/ui/Avatar/InitialsAvatar';

import {
  DASHBOARD_LIST_CLASSES,
  DASHBOARD_ROW_AVATAR_CLASSES,
  DASHBOARD_ROW_CLASSES,
  DASHBOARD_ROW_LINE_CLASSES,
  DASHBOARD_ROW_NAME_CLASSES,
  DASHBOARD_ROW_NAME_TEXT_CLASSES,
  DASHBOARD_ROW_TEXT_CLASSES,
} from '../dashboardRowClasses';
import { useFollowUps } from '../hooks/useFollowUps';
import { ListTileSkeleton } from '../skeletons/ListTileSkeleton';
import { DashboardCard } from './DashboardCard';
import { TileError } from './TileError';

export function FollowupsTile(): JSX.Element {
  const t = useTranslations('dashboard');
  const { data, isPending, isError, refetch } = useFollowUps(4);

  if (isPending) {
    return <ListTileSkeleton title={t('followups.title')} data-testid="followups-skeleton" />;
  }

  const items = data?.items ?? [];

  return (
    <DashboardCard
      title={t('followups.title')}
      data-testid="followups-tile"
      titleExtra={<span className="text-[13.5px] text-pc-quiet">{t('followups.sub')}</span>}
    >
      {isError ? (
        <TileError
          message={t('followups.errorRetry')}
          retryLabel={t('retry')}
          onRetry={() => refetch()}
        />
      ) : items.length === 0 ? (
        <p className="m-0 text-[14px] text-pc-quiet" data-testid="followups-empty">
          {t('followups.empty')}
        </p>
      ) : (
        <ul aria-label={t('followups.title')} className={DASHBOARD_LIST_CLASSES}>
          {items.map((item) => (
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
                  <bdi dir="ltr">{item.patient.phoneE164}</bdi>
                </span>
              </div>
              <span className="shrink-0 whitespace-nowrap text-[13.5px] text-pc-quiet">
                {t('followups.weeksAgo', { count: item.weeksSinceLastVisit })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  );
}
