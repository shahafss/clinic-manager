'use client';

import { useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { FileEditIcon } from '@/components/ui/icons/FileEditIcon';
import { PlusIcon } from '@/components/ui/icons/PlusIcon';
import { CountBadge } from '@/features/patients/components/_shared/CountBadge';
import { SectionIcon } from '@/features/patients/components/_shared/SectionIcon';
import { SectionTitle } from '@/features/patients/components/_shared/SectionTitle';

import { useSoapNoteList } from '../../api/useSoapNotes';
import { SoapNoteForm } from '../SoapNoteForm/SoapNoteForm';
import { SoapNoteItem } from '../SoapNoteItem/SoapNoteItem';

interface StandaloneNotesCardProps {
  patientId: string;
}

export function StandaloneNotesCard({ patientId }: StandaloneNotesCardProps): JSX.Element {
  const t = useTranslations('patients.profile.soap');
  const [showNewForm, setShowNewForm] = useState(false);

  const { data: allNotes, isPending, isError } = useSoapNoteList(patientId);
  const standalone = (allNotes ?? []).filter((n) => n.appointmentId === null);

  return (
    <section
      className="flex flex-col gap-4 bg-surface border border-line rounded-lg shadow-sm p-6"
      data-testid="unlinked-notes-section"
    >
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <SectionIcon>
            <FileEditIcon size={16} />
          </SectionIcon>
          <SectionTitle>{t('standaloneTitle')}</SectionTitle>
          <CountBadge n={standalone.length} />
        </div>
        {!showNewForm && (
          <button
            type="button"
            className="flex items-center gap-1.5 py-1.5 px-3.5 bg-terra text-surface border-none rounded-sm text-sm font-semibold cursor-pointer hover:bg-terra-700 transition-colors"
            onClick={() => setShowNewForm(true)}
            data-testid="add-unlinked-soap-note"
          >
            <PlusIcon size={14} />
            {t('newNote')}
          </button>
        )}
      </div>

      {/* New note form (prepended) */}
      {showNewForm && <SoapNoteForm patientId={patientId} onDone={() => setShowNewForm(false)} />}

      {/* Notes list */}
      <div className="max-h-64 overflow-y-auto flex flex-col gap-2 [scrollbar-width:thin]">
        {isPending && <p className="text-sm text-ink-2">{t('loading')}</p>}
        {isError && <p className="text-sm text-status-alert">{t('loadError')}</p>}
        {!isPending && !isError && standalone.length === 0 && (
          <p className="text-sm text-ink-2 italic">{t('empty')}</p>
        )}
        {standalone.map((note) => (
          <SoapNoteItem key={note.id} note={note} patientId={patientId} />
        ))}
      </div>
    </section>
  );
}
