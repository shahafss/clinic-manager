'use client';
import { useTranslations } from 'next-intl';

import { useSoapNoteList } from '../../api/useSoapNotes';
import { SoapNoteItem } from '../SoapNoteItem/SoapNoteItem';

import type { JSX } from 'react';

interface SoapNoteListProps {
  patientId: string;
}

export function SoapNoteList({ patientId }: SoapNoteListProps): JSX.Element {
  const t = useTranslations('patients.profile.soap');
  const { data: notes, isPending, isError } = useSoapNoteList(patientId);

  if (isPending) return <p className="text-ink-2 text-sm">{t('loading')}</p>;
  if (isError) return <p className="text-ink-2 text-sm">{t('loadError')}</p>;
  if (!notes || notes.length === 0)
    return <p className="text-ink-2 text-sm italic">{t('empty')}</p>;

  return (
    <ul className="list-none p-0 m-0 flex flex-col gap-3">
      {notes.map((note) => (
        <li key={note.id} className="block">
          <SoapNoteItem note={note} patientId={patientId} />
        </li>
      ))}
    </ul>
  );
}
