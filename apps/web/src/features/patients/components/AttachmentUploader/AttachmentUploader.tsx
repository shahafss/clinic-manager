'use client';

import { schemas } from '@clinic/shared';
import { useId, useRef, useState, type ChangeEvent } from 'react';
import { useTranslations } from 'next-intl';

import { usePatientAttachments, useUploadAttachment } from '@/features/patients/api/usePatients';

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
    <section className="flex flex-col gap-3 p-6 bg-surface border border-line rounded-lg shadow-sm">
      <div className="flex items-center gap-3 flex-wrap">
        {/* Native input is visually hidden; the custom button triggers it */}
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          className="sr-only"
          accept={ACCEPTED_TYPES}
          data-cy="attachment-input"
          onChange={handleFileChange}
          tabIndex={-1}
          aria-hidden="true"
        />
        <button
          type="button"
          className="flex-shrink-0 py-2 px-4 bg-surface-2 border border-line rounded-md text-sm font-medium text-ink cursor-pointer transition-[background,border-color] duration-fast enabled:hover:bg-surface-3 enabled:hover:border-line-2 disabled:opacity-[0.55] disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2"
          onClick={() => inputRef.current?.click()}
          disabled={uploadAttachment.isPending}
          data-cy="attachment-select-btn"
        >
          {t('selectFile')}
        </button>
        <span
          className="text-sm text-ink-2 overflow-hidden text-ellipsis whitespace-nowrap min-w-0"
          aria-live="polite"
        >
          {fileName ?? t('noFileSelected')}
        </span>
      </div>

      {uploadAttachment.isPending && <p className="m-0 text-sm text-ink-2">{t('uploading')}</p>}
      {uploadAttachment.isError && (
        <p className="m-0 text-sm text-status-alert">{t('uploadError')}</p>
      )}

      {attachments && attachments.length > 0 ? (
        <ul className="list-none m-0 p-0 flex flex-col gap-2">
          {attachments.map((attachment) => (
            <li
              key={attachment.id}
              className="py-2 px-3 text-sm text-ink bg-surface-2 border border-line rounded-md"
              data-cy="attachment-item"
            >
              {attachment.fileName}
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-sm text-ink-2">{t('empty')}</p>
      )}
    </section>
  );
}
