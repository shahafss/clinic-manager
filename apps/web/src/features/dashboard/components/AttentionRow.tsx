'use client';

import type { AttentionItem } from '@clinic/utils/dashboard';
import { relativeDayKind } from '@clinic/utils/dashboard';
import { isoToDate } from '@clinic/utils/date';
import { patientAvatarTint } from '@clinic/utils/patient';
import { useFormatter, useTranslations } from 'next-intl';
import type { JSX, MouseEvent } from 'react';

import { InitialsAvatar } from '@/components/ui/Avatar/InitialsAvatar';
import { Button } from '@/components/ui/Button/Button';
import { ButtonLink } from '@/components/ui/ButtonLink/ButtonLink';

import {
  DASHBOARD_ROW_AVATAR_CLASSES,
  DASHBOARD_ROW_CLASSES,
  DASHBOARD_ROW_WRAP_LINE_CLASSES,
  DASHBOARD_ROW_NAME_CLASSES,
  DASHBOARD_ROW_NAME_TEXT_CLASSES,
  DASHBOARD_ROW_TEXT_CLASSES,
} from '../dashboardRowClasses';

interface AttentionRowProps {
  readonly item: AttentionItem;
  /** The current time; null before mount (the day is then written as a date). */
  readonly now: Date | null;
  /** This row's appointment is loading: the button says so and ignores clicks. */
  readonly isOpening: boolean;
  readonly onOpen: (item: AttentionItem, opener: HTMLButtonElement) => void;
}

const WHEN_KEYS = {
  today: 'whenToday',
  tomorrow: 'whenTomorrow',
  other: 'whenDate',
} as const;

export function AttentionRow({ item, now, isOpening, onOpen }: AttentionRowProps): JSX.Element {
  const t = useTranslations('dashboard.attention');
  const format = useFormatter();

  const handleOpen = (event: MouseEvent<HTMLButtonElement>): void => {
    onOpen(item, event.currentTarget);
  };

  const dateOf = (iso: string): string =>
    format.dateTime(isoToDate(iso), { day: 'numeric', month: 'short' });
  const timeOf = (iso: string): string =>
    format.dateTime(isoToDate(iso), { hour: '2-digit', minute: '2-digit' });

  const line =
    item.type === 'missing_soap_note'
      ? t('missingSummary', { date: dateOf(item.endedAt) })
      : t('unconfirmed', {
          when: t(WHEN_KEYS[now === null ? 'other' : relativeDayKind(item.startsAt, now)], {
            time: timeOf(item.startsAt),
            date: dateOf(item.startsAt),
          }),
        });

  return (
    <li data-testid="attention-row" data-kind={item.type} className={DASHBOARD_ROW_CLASSES}>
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
        <span className={DASHBOARD_ROW_WRAP_LINE_CLASSES}>
          <bdi>{line}</bdi>
        </span>
      </div>
      <div className="shrink-0">
        {item.type === 'unconfirmed_appointment' ? (
          <Button
            variant="secondary"
            size="sm"
            data-testid="attention-open"
            aria-label={t('openAriaLabel', { name: item.patient.fullName })}
            aria-busy={isOpening || undefined}
            onClick={handleOpen}
          >
            {t('open')}
          </Button>
        ) : (
          <ButtonLink
            href={`/patients/${item.patient.id}#patient-section-appointments`}
            variant="secondary"
            size="sm"
            data-testid="attention-add-summary"
            aria-label={t('addSummaryAriaLabel', { name: item.patient.fullName })}
          >
            {t('addSummary')}
          </ButtonLink>
        )}
      </div>
    </li>
  );
}
