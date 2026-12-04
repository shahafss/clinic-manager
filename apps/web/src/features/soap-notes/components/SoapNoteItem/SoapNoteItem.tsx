'use client';

import { schemas } from '@clinic/shared';
import { isoToLocalDate } from '@clinic/utils/date';
import { useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { SoapNoteForm } from '../SoapNoteForm/SoapNoteForm';

interface SoapNoteItemProps {
  note: schemas.SoapNoteResponse;
  patientId: string;
}

export function SoapNoteItem({ note, patientId }: SoapNoteItemProps): JSX.Element {
  const t = useTranslations('patients.profile.soap');
  const tProfile = useTranslations('patients.profile');
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);

  const createdDate = isoToLocalDate(note.createdAt);
  const updatedDate = isoToLocalDate(note.updatedAt);

  if (editing) {
    return (
      <div className="border border-line rounded-md overflow-hidden" data-testid="soap-note-item">
        <SoapNoteForm patientId={patientId} existing={note} onDone={() => setEditing(false)} />
      </div>
    );
  }

  return (
    <div className="border border-line rounded-md overflow-hidden" data-testid="soap-note-item">
      <div className="flex items-center gap-2 p-3 bg-surface-2">
        <button
          type="button"
          className="flex-1 flex items-center gap-3 bg-transparent border-none p-0 text-start cursor-pointer text-ink"
          onClick={() => setExpanded((p) => !p)}
          aria-expanded={expanded}
        >
          <span className="text-xs text-ink-2 whitespace-nowrap">{createdDate}</span>
          <span className="flex-1 text-sm whitespace-nowrap overflow-hidden text-ellipsis">
            {note.assessment}
          </span>
          <span className="text-[10px] text-ink-2">{expanded ? '▲' : '▼'}</span>
        </button>
        <button
          type="button"
          className="py-1 px-3 bg-transparent border border-line rounded-sm text-xs cursor-pointer text-ink-2 whitespace-nowrap hover:border-terra hover:text-terra"
          onClick={() => setEditing(true)}
          data-testid="edit-soap-note"
        >
          {tProfile('edit')}
        </button>
      </div>

      {expanded && (
        <dl className="p-3 border-t border-line flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-semibold text-ink-2 uppercase tracking-[0.05em]">
              {t('sections.subjective')}
            </dt>
            <dd className="text-sm text-ink whitespace-pre-wrap">{note.subjective}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-semibold text-ink-2 uppercase tracking-[0.05em]">
              {t('sections.objective')}
            </dt>
            <dd className="text-sm text-ink whitespace-pre-wrap">{note.objective}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-semibold text-ink-2 uppercase tracking-[0.05em]">
              {t('sections.assessment')}
            </dt>
            <dd className="text-sm text-ink whitespace-pre-wrap">{note.assessment}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-semibold text-ink-2 uppercase tracking-[0.05em]">
              {t('sections.plan')}
            </dt>
            <dd className="text-sm text-ink whitespace-pre-wrap">{note.plan}</dd>
          </div>
          <p className="text-xs text-ink-2 m-0">
            {t('timestamps.createdAt', { date: createdDate })}
            {updatedDate !== createdDate &&
              ` · ${t('timestamps.updatedAt', { date: updatedDate })}`}
          </p>
        </dl>
      )}
    </div>
  );
}
