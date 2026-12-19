'use client';

import type { schemas } from '@clinic/shared';
import { isoToDate } from '@clinic/utils/date';
import { patientAvatarTint } from '@clinic/utils/patient';
import { treatmentTint } from '@clinic/utils/treatment-type';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import clsx from 'clsx';
import type { JSX } from 'react';

import { Badge } from '@/components/ui/Badge/Badge';
import { InitialsAvatar } from '@/components/ui/Avatar/InitialsAvatar';
import { StatusDot } from '@/components/ui/StatusDot/StatusDot';
import { AppointmentStatusBadge } from '@/features/patients/components/AppointmentStatusBadge/AppointmentStatusBadge';
import { tintStyle } from '@/lib/tintStyle';

import { agendaTimeWidthClasses } from '../agendaTimeClasses';

interface AgendaRowProps {
  readonly item: schemas.AgendaItem;
  /** The first appointment that has not started yet. */
  readonly isNext: boolean;
  /** Phones show the status as a dot with an accessible name only. */
  readonly isMobile: boolean;
}

export function AgendaRow({ item, isNext, isMobile }: AgendaRowProps): JSX.Element {
  const t = useTranslations('dashboard');
  const statusT = useTranslations('patients.record.status');
  const format = useFormatter();
  const locale = useLocale();
  const patientName = `${item.patient.firstName} ${item.patient.lastName}`;

  return (
    <li
      data-testid="agenda-row"
      data-next={isNext ? 'true' : undefined}
      className="flex items-center gap-[12px] border-0 border-b border-solid border-pc-hair py-[11px] text-[14.5px] first:pt-0 last:border-b-0 last:pb-0"
    >
      <span
        className={clsx(
          'shrink-0 whitespace-nowrap tabular-nums',
          agendaTimeWidthClasses(locale),
          isNext ? 'font-semibold text-pc-plum' : 'text-pc-quiet',
        )}
      >
        {format.dateTime(isoToDate(item.startsAt), { hour: '2-digit', minute: '2-digit' })}
      </span>
      <InitialsAvatar
        name={patientName}
        tint={patientAvatarTint(item.patient.id)}
        size="sm"
        className="max-[640px]:hidden"
      />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-[12px] gap-y-[4px]">
        <span
          title={patientName}
          className="block min-w-0 max-w-full font-medium text-pc-plum max-[640px]:basis-full"
        >
          <bdi className="block w-fit max-w-full truncate">{patientName}</bdi>
        </span>
        <Badge
          tone="tint"
          style={tintStyle(treatmentTint(item.treatmentType.color))}
          className="min-w-0 max-w-full"
        >
          <bdi title={item.treatmentType.name} className="block min-w-0 truncate">
            {item.treatmentType.name}
          </bdi>
        </Badge>
        {isNext ? <Badge tone="info">{t('agenda.next')}</Badge> : null}
      </div>
      <div className="shrink-0">
        {isMobile ? (
          <StatusDot status={item.status} label={statusT(item.status)} />
        ) : (
          <AppointmentStatusBadge status={item.status} />
        )}
      </div>
    </li>
  );
}
