'use client';

import { schemas } from '@clinic/shared';
import { formatTimeRange, isoToLocalDate } from '@clinic/utils/date';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { ChevronDownIcon } from '@/components/ui/icons/ChevronDownIcon';
import { PencilIcon } from '@/components/ui/icons/PencilIcon';
import { SoapNoteForm } from '@/features/soap-notes/components/SoapNoteForm/SoapNoteForm';

import { ApptStatusBadge } from '../_shared/ApptStatusBadge';
import { GhostButton } from '../_shared/GhostButton';
import { Kicker } from '../_shared/Kicker';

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
}

export function AppointmentRow({
  appt,
  linkedNote,
  patientId,
  expanded,
  onToggle,
}: AppointmentRowProps): JSX.Element {
  const t = useTranslations('patients.profile.history');
  const tSoap = useTranslations('patients.profile.soap');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const [soapEditing, setSoapEditing] = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  const dateLabel = isoToLocalDate(appt.startsAt);
  const timeLabel = formatTimeRange(appt.startsAt, appt.endsAt, locale);

  const soapSectionLabels: Record<SoapField, string> = {
    subjective: tSoap('sections.subjective'),
    objective: tSoap('sections.objective'),
    assessment: tSoap('sections.assessment'),
    plan: tSoap('sections.plan'),
  };

  return (
    <div
      className="shrink-0 border border-line rounded-md overflow-hidden"
      data-testid="appointment-history-row"
    >
      {/* Row header */}
      <button
        type="button"
        onClick={() => onToggle(appt.id)}
        aria-expanded={expanded}
        data-testid="appointment-history-row-toggle"
        className="w-full flex items-center gap-3 py-3 px-4 bg-surface border-none cursor-pointer text-start hover:bg-surface-2 transition-colors"
      >
        <div className="flex-1 min-w-0">
          <span className="text-sm font-bold text-ink">{dateLabel}</span>
          <span className="text-xs text-ink-3 ms-2">{timeLabel}</span>
        </div>
        <ApptStatusBadge status={appt.status} />
        <ChevronDownIcon
          size={16}
          className={`text-ink-3 transition-transform duration-200 shrink-0 ${expanded ? 'rotate-180' : 'rotate-0'}`}
        />
      </button>

      {/* Expanded body */}
      {expanded && (
        <div className="py-3.5 px-4 pb-4 border-t border-line bg-surface">
          {/* Appointment notes (read-only) */}
          <div className="mb-3.5">
            <Kicker>{t('appointmentNotes')}</Kicker>
            <p
              className={`text-sm ms-3 mt-1.5 border-s-2 border-line ps-3 leading-normal m-0 ${appt.notes ? 'text-ink' : 'text-ink-3'}`}
            >
              {appt.notes || '—'}
            </p>
          </div>

          {/* SOAP section */}
          <div className="py-3.5 px-4 bg-surface-2 rounded-md border border-line">
            <div className="flex items-center justify-between mb-3">
              <Kicker>{t('soapNote')}</Kicker>
              {linkedNote && !soapEditing && (
                <GhostButton
                  icon={<PencilIcon size={12} />}
                  onClick={() => setSoapEditing(true)}
                  data-testid="edit-linked-soap-note"
                >
                  {tCommon('edit')}
                </GhostButton>
              )}
            </div>

            {linkedNote && !soapEditing && (
              <div className="flex flex-col gap-2.5">
                {SOAP_FIELDS.map((field) => (
                  <div key={field} className="flex gap-2.5 items-start">
                    <span className="shrink-0 w-5 h-5 rounded-sm bg-terra-soft text-terra text-xs font-bold flex items-center justify-center mt-px">
                      {SOAP_LETTER[field]}
                    </span>
                    <div className="leading-normal">
                      <span className="text-2xs font-bold text-ink-3 uppercase tracking-widest me-1">
                        {soapSectionLabels[field]}
                      </span>
                      <span className="text-sm text-ink">{linkedNote[field]}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {linkedNote && soapEditing && (
              <SoapNoteForm
                patientId={patientId}
                existing={linkedNote}
                onDone={() => setSoapEditing(false)}
              />
            )}

            {!linkedNote && !addingNote && (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-full border border-terra bg-transparent text-terra text-sm font-semibold cursor-pointer hover:bg-terra-soft transition-colors mt-1"
                onClick={() => setAddingNote(true)}
                data-testid="add-soap-note"
              >
                + {t('addSoapNote')}
              </button>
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
