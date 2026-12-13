import type { JSX } from 'react';

import { useTranslations } from 'next-intl';

import type { schemas } from '@clinic/shared';

import { Badge } from '@/components/ui/Badge/Badge';
import { StatusDot } from '@/components/ui/StatusDot/StatusDot';

interface AppointmentStatusBadgeProps {
  readonly status: schemas.AppointmentStatus;
}

/** The status name comes from the patients-only keys (the calendar keeps its own wording). */
export function AppointmentStatusBadge({ status }: AppointmentStatusBadgeProps): JSX.Element {
  const t = useTranslations('patients.record.status');
  const label = t(status);
  return (
    <Badge tone="neutral">
      <StatusDot status={status} label={label} showLabel />
    </Badge>
  );
}
