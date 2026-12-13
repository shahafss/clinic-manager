'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { JSX } from 'react';

import type { schemas } from '@clinic/shared';
import { computeAge, formatMonthYear } from '@clinic/utils/date';
import { patientAvatarTint } from '@clinic/utils/patient';

import { ActionMenu, type ActionMenuItem } from '@/components/ui/ActionMenu/ActionMenu';
import { InitialsAvatar } from '@/components/ui/Avatar/InitialsAvatar';
import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import { useIsMobile } from '@/lib/useIsMobile';

interface PatientRecordHeaderProps {
  readonly patient: schemas.PatientResponse;
  /** The details are open for editing: Edit is disabled. */
  readonly editing: boolean;
  readonly onQuickNote: () => void;
  readonly onQuickAppointment: () => void;
  readonly onEdit: () => void;
  readonly onDelete: () => void;
}

export function PatientRecordHeader({
  patient,
  editing,
  onQuickNote,
  onQuickAppointment,
  onEdit,
  onDelete,
}: PatientRecordHeaderProps): JSX.Element {
  const t = useTranslations('patients');
  const locale = useLocale();
  const isMobile = useIsMobile();

  const since = t('record.since', { date: formatMonthYear(patient.createdAt, locale) });

  const editItem: ActionMenuItem = {
    id: 'edit',
    label: t('profile.edit'),
    icon: 'pencil',
    disabled: editing,
    onSelect: onEdit,
    attrs: { 'data-cy': 'edit-patient' },
  };
  const deleteItem: ActionMenuItem = {
    id: 'delete',
    label: t('profile.delete'),
    icon: 'trash',
    danger: true,
    onSelect: onDelete,
    attrs: { 'data-cy': 'delete-patient' },
  };

  return (
    <header className="mb-[22px] flex flex-wrap items-center gap-[16px] max-[640px]:mb-0 max-[640px]:flex-col max-[640px]:items-stretch max-[640px]:gap-[14px] max-[640px]:bg-white max-[640px]:px-[16px] max-[640px]:pb-[14px] max-[640px]:pt-[16px]">
      <div className="flex min-w-0 items-center gap-[16px] max-[640px]:gap-[12px]">
        <InitialsAvatar
          name={patient.fullName}
          tint={patientAvatarTint(patient.id)}
          size="lg"
          className="max-[640px]:h-[52px] max-[640px]:w-[52px] max-[640px]:rounded-pc-xl max-[640px]:text-[18px]"
        />
        <div className="min-w-0">
          <h1
            title={patient.fullName}
            className="m-0 truncate text-[28px] font-bold leading-[1.2] text-pc-plum max-[640px]:text-[22px]"
          >
            {patient.fullName}
          </h1>
          <p className="m-0 mt-[2px] text-[14.5px] text-pc-quiet max-[640px]:text-[14px]">
            {patient.dateOfBirth ? (
              <>
                <span data-cy="patient-age">
                  {t('record.age', { age: computeAge(patient.dateOfBirth) })}
                </span>
                {' · '}
              </>
            ) : null}
            {since}
          </p>
        </div>
      </div>
      <div className="ms-auto flex items-center gap-[8px] max-[640px]:ms-0">
        <Button
          variant="secondary"
          onClick={onQuickNote}
          data-cy="patient-quick-note"
          className="max-[640px]:flex-1"
        >
          <Icon name="note" size={16} />
          {t('record.quickNote')}
        </Button>
        <Button
          variant="primary"
          onClick={onQuickAppointment}
          data-cy="patient-quick-appointment"
          className="max-[640px]:flex-1"
        >
          <Icon name="cal" size={16} />
          {t('record.quickAppointment')}
        </Button>
        {isMobile ? null : (
          <Button variant="secondary" onClick={onEdit} disabled={editing} data-cy="edit-patient">
            <Icon name="pencil" size={16} />
            {t('profile.edit')}
          </Button>
        )}
        <ActionMenu
          label={t('record.more')}
          items={isMobile ? [editItem, deleteItem] : [deleteItem]}
          triggerAttrs={{ 'data-cy': 'patient-more' }}
          bordered={isMobile}
        />
      </div>
    </header>
  );
}
