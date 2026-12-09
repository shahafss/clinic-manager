'use client';

import { schemas } from '@clinic/shared';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { StatusDot } from '@/components/ui/StatusDot/StatusDot';
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl';

const GROUP_HOOK = { 'data-cy': 'appointment-status-control' };

export interface AppointmentStatusControlProps {
  currentStatus: schemas.AppointmentStatus;
  onTransition: (status: schemas.AppointmentStatus) => void;
  /** `chips` is the phone's wrapping row of round chips; `segmented` the joined control. */
  layout?: 'segmented' | 'chips';
}

export function AppointmentStatusControl({
  currentStatus,
  onTransition,
  layout = 'segmented',
}: AppointmentStatusControlProps): JSX.Element {
  const t = useTranslations('appointments');

  if (layout === 'chips') {
    return (
      <div
        role="group"
        aria-label={t('field.status')}
        className="flex flex-wrap gap-[8px] font-pc"
        {...GROUP_HOOK}
      >
        {schemas.appointmentStatusSchema.options.map((status) => {
          const current = status === currentStatus;
          return (
            <button
              key={status}
              type="button"
              aria-pressed={current}
              disabled={current}
              onClick={() => onTransition(status)}
              data-cy={`status-btn-${status}`}
              className={clsx(
                'm-0 inline-flex h-[36px] items-center justify-center gap-[7px] whitespace-nowrap rounded-full border-0 px-[14px] font-pc text-[13px] transition-colors duration-150 ease-pc motion-reduce:transition-none',
                current
                  ? 'cursor-default bg-pc-teal-soft font-medium text-pc-teal-ink shadow-[inset_0_0_0_1.5px_var(--pc-teal)]'
                  : 'cursor-pointer bg-white text-pc-nav shadow-[inset_0_0_0_1px_var(--pc-line)] hover:bg-pc-fill active:bg-pc-fill-2',
              )}
            >
              <span aria-hidden="true" className="inline-flex">
                <StatusDot status={status} label={t(`status.${status}`)} />
              </span>
              {t(`status.${status}`)}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <SegmentedControl
      label={t('field.status')}
      fullWidth
      value={currentStatus}
      onChange={onTransition}
      groupProps={GROUP_HOOK}
      options={schemas.appointmentStatusSchema.options.map((status) => ({
        value: status,
        label: t(`status.${status}`),
        disabled: status === currentStatus,
        // Five options share the dialog's width; English labels need the tighter padding.
        className: 'min-w-0 !px-[5px]',
        'data-cy': `status-btn-${status}`,
      }))}
    />
  );
}
