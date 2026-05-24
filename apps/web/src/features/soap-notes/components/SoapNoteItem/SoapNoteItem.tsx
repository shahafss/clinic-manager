'use client';

import { schemas } from '@clinic/shared';
import { isoToLocalDate } from '@clinic/utils/date';
import { useState } from 'react';

import { SoapNoteForm } from '../SoapNoteForm/SoapNoteForm';

import styles from './SoapNoteItem.module.css';

interface SoapNoteItemProps {
  note: schemas.SoapNoteResponse;
  patientId: string;
}

export function SoapNoteItem({ note, patientId }: SoapNoteItemProps): JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);

  const createdDate = isoToLocalDate(note.createdAt);
  const updatedDate = isoToLocalDate(note.updatedAt);

  if (editing) {
    return (
      <div className={styles.item} data-testid="soap-note-item">
        <SoapNoteForm patientId={patientId} existing={note} onDone={() => setEditing(false)} />
      </div>
    );
  }

  return (
    <div className={styles.item} data-testid="soap-note-item">
      <div className={styles.header}>
        <button
          type="button"
          className={styles.toggleButton}
          onClick={() => setExpanded((p) => !p)}
          aria-expanded={expanded}
        >
          <span className={styles.date}>{createdDate}</span>
          <span className={styles.preview}>{note.assessment}</span>
          <span className={styles.chevron}>{expanded ? '▲' : '▼'}</span>
        </button>
        <button
          type="button"
          className={styles.editButton}
          onClick={() => setEditing(true)}
          data-testid="edit-soap-note"
        >
          Edit
        </button>
      </div>

      {expanded && (
        <dl className={styles.sections}>
          <div className={styles.section}>
            <dt className={styles.term}>Subjective</dt>
            <dd className={styles.value}>{note.subjective}</dd>
          </div>
          <div className={styles.section}>
            <dt className={styles.term}>Objective</dt>
            <dd className={styles.value}>{note.objective}</dd>
          </div>
          <div className={styles.section}>
            <dt className={styles.term}>Assessment</dt>
            <dd className={styles.value}>{note.assessment}</dd>
          </div>
          <div className={styles.section}>
            <dt className={styles.term}>Plan</dt>
            <dd className={styles.value}>{note.plan}</dd>
          </div>
          <p className={styles.timestamps}>
            Created {createdDate}
            {updatedDate !== createdDate && ` · Updated ${updatedDate}`}
          </p>
        </dl>
      )}
    </div>
  );
}
