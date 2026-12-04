'use client';

import { schemas } from '@clinic/shared';
import { formatBytes } from '@clinic/utils/attachment';
import { isInlineViewableMime } from '@clinic/utils/attachment';
import { useTranslations } from 'next-intl';
import { useId, useRef, useState, type ChangeEvent, type DragEvent, type JSX } from 'react';

import { ChevronDownIcon } from '@/components/ui/icons/ChevronDownIcon';
import { DownloadIcon } from '@/components/ui/icons/DownloadIcon';
import { EyeIcon } from '@/components/ui/icons/EyeIcon';
import { FileTextIcon } from '@/components/ui/icons/FileTextIcon';
import { ImageIcon } from '@/components/ui/icons/ImageIcon';
import { PaperclipIcon } from '@/components/ui/icons/PaperclipIcon';
import { UploadIcon } from '@/components/ui/icons/UploadIcon';
import { fetchWithAuth } from '@/lib/dashboard-api';
import { usePatientAttachments, useUploadAttachment } from '../../api/usePatients';
import { AttachmentViewerModal } from '../AttachmentViewerModal/AttachmentViewerModal';
import { CountBadge } from '../_shared/CountBadge';
import { LinkButton } from '../_shared/LinkButton';
import { SectionIcon } from '../_shared/SectionIcon';
import { SectionTitle } from '../_shared/SectionTitle';

const ACCEPTED_TYPES = schemas.ALLOWED_ATTACHMENT_MIME_TYPES.join(',');

async function triggerDownload(patientId: string, attachmentId: string): Promise<void> {
  const { url } = await fetchWithAuth<schemas.AttachmentDownloadResponse>(
    `/patients/${patientId}/attachments/${attachmentId}/download-url`,
  );
  window.location.href = url;
}

interface DocumentsCardProps {
  patientId: string;
}

export function DocumentsCard({ patientId }: DocumentsCardProps): JSX.Element {
  const t = useTranslations('patients.profile.attachments');
  const [open, setOpen] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [pendingDownloadId, setPendingDownloadId] = useState<string | null>(null);
  const [viewingAttachment, setViewingAttachment] = useState<schemas.AttachmentResponse | null>(
    null,
  );

  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const { data: attachments, isPending, isError } = usePatientAttachments(patientId);
  const uploadAttachment = useUploadAttachment(patientId);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) uploadAttachment.mutate(file);
  }

  function handleDrop(event: DragEvent): void {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) uploadAttachment.mutate(file);
  }

  async function handleDownload(attachmentId: string): Promise<void> {
    setPendingDownloadId(attachmentId);
    try {
      await triggerDownload(patientId, attachmentId);
    } finally {
      setPendingDownloadId(null);
    }
  }

  const count = attachments?.length ?? 0;

  return (
    <>
      <div className="bg-surface border border-line rounded-lg shadow-sm overflow-hidden">
        {/* Accordion header */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="w-full flex items-center justify-between px-6 py-5 bg-transparent border-none cursor-pointer text-start hover:bg-surface-2 transition-colors"
          aria-expanded={open}
          data-cy="documents-accordion-toggle"
        >
          <div className="flex items-center gap-2.5">
            <SectionIcon>
              <PaperclipIcon size={16} />
            </SectionIcon>
            <SectionTitle>{t('documentsTitle')}</SectionTitle>
            <CountBadge n={count} />
          </div>
          <ChevronDownIcon
            size={18}
            className={`text-ink-3 transition-transform duration-200 ${open ? 'rotate-180' : 'rotate-0'}`}
          />
        </button>

        {open && (
          <div className="px-6 pb-6 border-t border-line">
            {/* Hidden file input */}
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

            {/* Drop zone */}
            <div
              className={`mt-5 border-2 border-dashed rounded-lg py-7 px-6 text-center cursor-default transition-colors ${isDragging ? 'border-terra bg-terra-soft' : 'border-line bg-surface-2'}`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="text-ink-3 flex justify-center mb-2.5">
                <UploadIcon size={32} />
              </div>
              <p className="text-sm text-ink-2 m-0 mb-3">{t('dropZone')}</p>
              <button
                type="button"
                className="py-1.5 px-3.5 bg-surface border border-line rounded-sm text-sm font-medium text-ink cursor-pointer hover:bg-surface-2 transition-colors disabled:opacity-60"
                onClick={() => inputRef.current?.click()}
                disabled={uploadAttachment.isPending}
                data-cy="attachment-select-btn"
              >
                {t('browse')}
              </button>
              <p className="text-xs text-ink-3 m-0 mt-2.5">{t('fileTypes')}</p>
            </div>

            {uploadAttachment.isPending && (
              <p className="text-sm text-ink-2 mt-3 mb-0">{t('uploading')}</p>
            )}
            {uploadAttachment.isError && (
              <p className="text-sm text-status-alert mt-3 mb-0">{t('uploadError')}</p>
            )}

            {/* File list */}
            <div className="mt-5 pt-5 border-t border-line flex flex-col gap-2">
              {isPending && <p className="text-sm text-ink-2">{t('loading')}</p>}
              {isError && <p className="text-sm text-status-alert">{t('loadingError')}</p>}
              {!isPending && !isError && attachments && attachments.length === 0 && (
                <p className="text-sm text-ink-2">{t('empty')}</p>
              )}
              {attachments?.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-3 py-2.5 px-3 rounded-md bg-surface border border-line hover:bg-surface-2 transition-colors"
                  data-cy="attachment-item"
                >
                  <span className="text-terra shrink-0">
                    {att.mimeType === 'application/pdf' ? (
                      <FileTextIcon size={18} />
                    ) : (
                      <ImageIcon size={18} />
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink m-0 overflow-hidden text-ellipsis whitespace-nowrap">
                      {att.fileName}
                    </p>
                    <p className="text-xs text-ink-3 m-0 mt-0.5">{formatBytes(att.sizeBytes)}</p>
                  </div>
                  <div className="flex gap-0.5 shrink-0">
                    {isInlineViewableMime(att.mimeType) && (
                      <LinkButton
                        icon={<EyeIcon size={13} />}
                        onClick={() => setViewingAttachment(att)}
                        data-cy="attachment-view"
                      >
                        {t('view')}
                      </LinkButton>
                    )}
                    <LinkButton
                      icon={<DownloadIcon size={13} />}
                      onClick={() => void handleDownload(att.id)}
                      disabled={pendingDownloadId === att.id}
                      data-cy="attachment-download"
                    >
                      {pendingDownloadId === att.id ? t('preparing') : t('download')}
                    </LinkButton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {viewingAttachment && (
        <AttachmentViewerModal
          patientId={patientId}
          attachment={viewingAttachment}
          onClose={() => setViewingAttachment(null)}
        />
      )}
    </>
  );
}
