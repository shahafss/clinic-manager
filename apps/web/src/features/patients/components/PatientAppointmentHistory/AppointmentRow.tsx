'use client';

import { schemas } from '@clinic/shared';
import { formatDateNumeric, formatTimeRange } from '@clinic/utils/date';
import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import { SoapNoteForm } from '@/features/soap-notes/components/SoapNoteForm/SoapNoteForm';

import { AppointmentStatusBadge } from '../AppointmentStatusBadge/AppointmentStatusBadge';
import { TreatmentBadge } from '../TreatmentBadge/TreatmentBadge';

const SOAP_FIELDS = ['subjective', 'objective', 'assessment', 'plan'] as const;
type SoapField = (typeof SOAP_FIELDS)[number];

const SOAP_LETTER: Record<SoapField, string> = {
  subjective: 'S',
  objective: 'O',
  assessment: 'A',
  plan: 'P',
};

interface AppointmentRowProps {
  appt: schemas.AppointmentResponse;
  linkedNote: schemas.SoapNoteResponse | undefined;
  patientId: string;
  expanded: boolean;
  onToggle: (id: string) => void;
  /** The page's treatment types (passed down, not fetched); `undefined` while loading. */
  treatmentTypes: readonly schemas.TreatmentTypeResponse[] | undefined;
}

export function AppointmentRow({
  appt,
  linkedNote,
  patientId,
  expanded,
  onToggle,
  treatmentTypes,
}: AppointmentRowProps): JSX.Element {
  const t = useTranslations('patients.profile.history');
  const tSoap = useTranslations('patients.profile.soap');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const [soapEditing, setSoapEditing] = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  const dateLabel = formatDateNumeric(appt.startsAt, locale);
  const timeLabel = formatTimeRange(appt.startsAt, appt.endsAt, locale);

  const soapSectionLabels: Record<SoapField, string> = {
    subjective: tSoap('sections.subjective'),
    objective: tSoap('sections.objective'),
    assessment: tSoap('sections.assessment'),
    plan: tSoap('sections.plan'),
  };

  return (
    <div
      className="shrink-0 border-0 border-b border-solid border-pc-hair last:border-b-0"
      data-testid="appointment-history-row"
    >
      <button
        type="button"
        onClick={() => onToggle(appt.id)}
        aria-expanded={expanded}
        data-testid="appointment-history-row-toggle"
        className="flex -mx-[8px] w-[calc(100%+16px)] cursor-pointer flex-wrap items-center gap-x-[12px] gap-y-[6px] rounded-pc-md border-0 bg-transparent px-[8px] py-[11px] text-start font-pc text-[14.5px] text-pc-body transition-colors duration-150 ease-pc hover:bg-pc-fill active:bg-pc-fill-2 motion-reduce:transition-none"
      >
        <span className="font-medium tabular-nums text-pc-plum">
          {dateLabel}
          <span className="font-normal text-pc-quiet"> · </span>
          <bdi className="font-normal text-pc-quiet">{timeLabel}</bdi>
        </span>
        <TreatmentBadge treatmentTypeId={appt.treatmentTypeId} types={treatmentTypes} />
        <span className="ms-auto flex items-center gap-[10px]">
          <AppointmentStatusBadge status={appt.status} />
          <Icon
            name="down"
            size={18}
            className={clsx(
              'shrink-0 text-pc-quiet transition-transform duration-150 motion-reduce:transition-none',
              expanded ? 'rotate-180' : 'rotate-0',
            )}
          />
        </span>
      </button>

      {expanded && (
        <div className="flex flex-col gap-[14px] pb-[14px]">
          <div>
            <p className="m-0 text-[13px] font-medium text-pc-quiet">{t('appointmentNotes')}</p>
            <p
              className={clsx(
                'm-0 mt-[4px] whitespace-pre-wrap text-[14px] [overflow-wrap:anywhere]',
                appt.notes ? 'text-pc-body' : 'text-pc-quiet',
              )}
            >
              {appt.notes || '—'}
            </p>
          </div>

          <div className="rounded-pc-lg bg-pc-fill p-[14px]">
            <div className="mb-[10px] flex items-center justify-between gap-[10px]">
              <p className="m-0 text-[13px] font-medium text-pc-quiet">{t('soapNote')}</p>
              {linkedNote && !soapEditing && (
                <Button
                  variant="quiet"
                  onClick={() => setSoapEditing(true)}
                  data-testid="edit-linked-soap-note"
                >
                  <Icon name="pencil" size={16} />
                  {tCommon('edit')}
                </Button>
              )}
            </div>

            {linkedNote && !soapEditing && (
              <dl className="m-0 grid grid-cols-[22px_1fr] gap-x-[10px] gap-y-[5px] text-[14px]">
                {SOAP_FIELDS.map((field) => (
                  <div key={field} className="contents">
                    <dt className="m-0 font-semibold text-pc-teal-ink">{SOAP_LETTER[field]}</dt>
                    <dd className="m-0 whitespace-pre-wrap text-pc-body [overflow-wrap:anywhere]">
                      <span className="me-[6px] font-semibold text-pc-teal-ink">
                        {soapSectionLabels[field]}
                      </span>
                      {linkedNote[field]}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {linkedNote && soapEditing && (
              <SoapNoteForm
                patientId={patientId}
                existing={linkedNote}
                onDone={() => setSoapEditing(false)}
              />
            )}

            {!linkedNote && !addingNote && (
              <Button
                variant="secondary"
                onClick={() => setAddingNote(true)}
                data-testid="add-soap-note"
              >
                <Icon name="plus" size={16} />
                {t('addSoapNote')}
              </Button>
            )}

            {!linkedNote && addingNote && (
              <SoapNoteForm
                patientId={patientId}
                appointmentId={appt.id}
                onDone={() => setAddingNote(false)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
