'use client';

import { schemas } from '@clinic/shared';
import { useId, useRef, useState, type ChangeEvent } from 'react';
import { useTranslations } from 'next-intl';

import { usePatientAttachments, useUploadAttachment } from '@/features/patients/api/usePatients';

import styles from './AttachmentUploader.module.css';

const ACCEPTED_TYPES = schemas.ALLOWED_ATTACHMENT_MIME_TYPES.join(',');

/** Lists a patient's file attachments and uploads new ones via a presigned URL. */
export function AttachmentUploader({ patientId }: { patientId: string }): JSX.Element {
  const t = useTranslations('patients.profile.attachments');
  const { data: attachments } = usePatientAttachments(patientId);
  const uploadAttachment = useUploadAttachment(patientId);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [fileName, setFileName] = useState<string | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    setFileName(file?.name ?? null);
    event.target.value = '';
    if (file) {
      uploadAttachment.mutate(file);
    }
  }

  return (
    <section className={styles.uploader}>
      <div className={styles.field}>
        {/* Native input is visually hidden; the custom button triggers it */}
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          className={styles.hiddenInput}
          accept={ACCEPTED_TYPES}
          data-cy="attachment-input"
          onChange={handleFileChange}
          tabIndex={-1}
          aria-hidden="true"
        />
        <button
          type="button"
          className={styles.fileBtn}
          onClick={() => inputRef.current?.click()}
          disabled={uploadAttachment.isPending}
          data-cy="attachment-select-btn"
        >
          {t('selectFile')}
        </button>
        <span className={styles.fileNameDisplay} aria-live="polite">
          {fileName ?? t('noFileSelected')}
        </span>
      </div>

      {uploadAttachment.isPending && <p className={styles.status}>{t('uploading')}</p>}
      {uploadAttachment.isError && <p className={styles.error}>{t('uploadError')}</p>}

      {attachments && attachments.length > 0 ? (
        <ul className={styles.list}>
          {attachments.map((attachment) => (
            <li key={attachment.id} className={styles.item} data-cy="attachment-item">
              {attachment.fileName}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>{t('empty')}</p>
      )}
    </section>
  );
}
