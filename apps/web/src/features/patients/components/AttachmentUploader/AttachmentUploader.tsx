'use client';

import { schemas } from '@clinic/shared';
import type { ChangeEvent } from 'react';

import { usePatientAttachments, useUploadAttachment } from '@/features/patients/api/usePatients';

import styles from './AttachmentUploader.module.css';

const ACCEPTED_TYPES = schemas.ALLOWED_ATTACHMENT_MIME_TYPES.join(',');

/** Lists a patient's file attachments and uploads new ones via a presigned URL. */
export function AttachmentUploader({ patientId }: { patientId: string }): JSX.Element {
  const { data: attachments } = usePatientAttachments(patientId);
  const uploadAttachment = useUploadAttachment(patientId);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      uploadAttachment.mutate(file);
    }
  }

  return (
    <section className={styles.uploader}>
      <h2 className={styles.title}>Attachments</h2>

      <label className={styles.field}>
        <span className={styles.fieldLabel}>Add a file</span>
        <input
          type="file"
          className={styles.input}
          accept={ACCEPTED_TYPES}
          data-cy="attachment-input"
          onChange={handleFileChange}
        />
      </label>

      {uploadAttachment.isPending && <p className={styles.status}>Uploading…</p>}
      {uploadAttachment.isError && <p className={styles.error}>Upload failed. Please try again.</p>}

      {attachments && attachments.length > 0 ? (
        <ul className={styles.list}>
          {attachments.map((attachment) => (
            <li key={attachment.id} className={styles.item} data-cy="attachment-item">
              {attachment.fileName}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>No attachments yet.</p>
      )}
    </section>
  );
}
