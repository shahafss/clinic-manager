'use client';

import { schemas } from '@clinic/shared';
import { formatDateNumeric } from '@clinic/utils/date';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import { TreatmentBadge } from '@/features/patients/components/TreatmentBadge/TreatmentBadge';

import { SoapNoteForm } from '../SoapNoteForm/SoapNoteForm';

const SOAP_FIELDS = ['subjective', 'objective', 'assessment', 'plan'] as const;

const SOAP_LETTER: Record<(typeof SOAP_FIELDS)[number], string> = {
  subjective: 'S',
  objective: 'O',
  assessment: 'A',
  plan: 'P',
};

const ITEM_CLASSES =
  'border-0 border-b border-solid border-pc-hair py-[12px] first:pt-0 last:border-b-0 last:pb-0';

interface SoapNoteItemProps {
  note: schemas.SoapNoteResponse;
  patientId: string;
  /** The date to show; the note's creation date when absent. */
  date?: string;
  /** The linked appointment, when the note has one that is loaded. */
  appointment?: { startsAt: string; treatmentTypeId: string } | null;
  /** The page's treatment types (passed down, not fetched). */
  treatmentTypes?: readonly schemas.TreatmentTypeResponse[] | undefined;
}

export function SoapNoteItem({
  note,
  patientId,
  date,
  appointment = null,
  treatmentTypes,
}: SoapNoteItemProps): JSX.Element {
  const t = useTranslations('patients.profile.soap');
  const tProfile = useTranslations('patients.profile');
  const locale = useLocale();
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);

  const shownDate = formatDateNumeric(date ?? note.createdAt, locale);
  const createdDate = formatDateNumeric(note.createdAt, locale);
  const updatedDate = formatDateNumeric(note.updatedAt, locale);

  if (editing) {
    return (
      <div className={ITEM_CLASSES} data-testid="soap-note-item">
        <SoapNoteForm patientId={patientId} existing={note} onDone={() => setEditing(false)} />
      </div>
    );
  }

  return (
    <div className={ITEM_CLASSES} data-testid="soap-note-item">
      <div className="flex items-center gap-[10px]">
        <button
          type="button"
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-[10px] border-0 bg-transparent p-0 text-start font-pc text-[14.5px] text-pc-body transition-colors duration-150 ease-pc hover:bg-pc-fill active:bg-pc-fill-2 motion-reduce:transition-none"
          onClick={() => setExpanded((previous) => !previous)}
          aria-expanded={expanded}
        >
          <span className="whitespace-nowrap font-medium tabular-nums text-pc-plum">
            {shownDate}
          </span>
          {appointment ? (
            <TreatmentBadge treatmentTypeId={appointment.treatmentTypeId} types={treatmentTypes} />
          ) : null}
          <span className="min-w-0 flex-1 truncate text-pc-quiet">{note.assessment}</span>
          <Icon
            name="down"
            size={18}
            className={clsx(
              'shrink-0 text-pc-quiet transition-transform duration-150 motion-reduce:transition-none',
              expanded ? 'rotate-180' : 'rotate-0',
            )}
          />
        </button>
        <Button variant="quiet" onClick={() => setEditing(true)} data-testid="edit-soap-note">
          <Icon name="pencil" size={16} />
          {tProfile('edit')}
        </Button>
      </div>

      {expanded ? (
        <>
          <dl className="m-0 mt-[8px] grid grid-cols-[22px_1fr] gap-x-[10px] gap-y-[5px] text-[14px]">
            {SOAP_FIELDS.map((field) => (
              <div key={field} className="contents">
                <dt className="m-0 font-semibold text-pc-teal-ink">
                  <span aria-hidden="true">{SOAP_LETTER[field]}</span>
                  <span className="sr-only">{t(`sections.${field}`)}</span>
                </dt>
                <dd className="m-0 whitespace-pre-wrap text-pc-body [overflow-wrap:anywhere]">
                  {note[field]}
                </dd>
              </div>
            ))}
          </dl>
          <p className="m-0 mt-[10px] text-[13px] text-pc-quiet">
            {t('timestamps.createdAt', { date: createdDate })}
            {updatedDate !== createdDate
              ? ` · ${t('timestamps.updatedAt', { date: updatedDate })}`
              : ''}
          </p>
        </>
      ) : null}
    </div>
  );
}
