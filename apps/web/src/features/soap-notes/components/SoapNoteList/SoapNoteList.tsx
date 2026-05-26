'use client';

import { useTranslations } from 'next-intl';

import { useSoapNoteList } from '../../api/useSoapNotes';
import { SoapNoteItem } from '../SoapNoteItem/SoapNoteItem';

import styles from './SoapNoteList.module.css';

interface SoapNoteListProps {
  patientId: string;
}

export function SoapNoteList({ patientId }: SoapNoteListProps): JSX.Element {
  const t = useTranslations('patients.profile.soap');
  const { data: notes, isPending, isError } = useSoapNoteList(patientId);

  if (isPending) return <p className={styles.state}>{t('loading')}</p>;
  if (isError) return <p className={styles.state}>{t('loadError')}</p>;
  if (!notes || notes.length === 0) return <p className={styles.empty}>{t('empty')}</p>;

  return (
    <ul className={styles.list}>
      {notes.map((note) => (
        <li key={note.id} className={styles.item}>
          <SoapNoteItem note={note} patientId={patientId} />
        </li>
      ))}
    </ul>
  );
}
