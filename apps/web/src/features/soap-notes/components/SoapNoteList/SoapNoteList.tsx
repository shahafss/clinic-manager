'use client';

import { useSoapNoteList } from '../../api/useSoapNotes';
import { SoapNoteItem } from '../SoapNoteItem/SoapNoteItem';

import styles from './SoapNoteList.module.css';

interface SoapNoteListProps {
  patientId: string;
}

export function SoapNoteList({ patientId }: SoapNoteListProps): JSX.Element {
  const { data: notes, isPending, isError } = useSoapNoteList(patientId);

  if (isPending) return <p className={styles.state}>Loading notes…</p>;
  if (isError) return <p className={styles.state}>Failed to load notes.</p>;
  if (!notes || notes.length === 0) return <p className={styles.empty}>No unlinked notes yet.</p>;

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
