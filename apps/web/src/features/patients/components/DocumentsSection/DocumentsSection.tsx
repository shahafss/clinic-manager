'use client';

import { schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type JSX,
} from 'react';

import { Badge } from '@/components/ui/Badge/Badge';
import { Button } from '@/components/ui/Button/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog';
import { Icon } from '@/components/ui/Icon/Icon';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { fetchWithAuth } from '@/lib/dashboard-api';
import { useIsMobile } from '@/lib/useIsMobile';

import {
  useDeleteAttachment,
  usePatientAttachments,
  useUploadAttachment,
} from '../../api/usePatients';
import { patientSectionDomId } from '../../lib/patientSections';
import { AttachmentViewerModal } from '../AttachmentViewerModal/AttachmentViewerModal';
import { DocumentDropArea } from '../DocumentDropArea/DocumentDropArea';
import { DocumentRow } from '../DocumentRow/DocumentRow';
import { PatientSection } from '../PatientSection/PatientSection';

const ACCEPTED_TYPES = schemas.ALLOWED_ATTACHMENT_MIME_TYPES.join(',');

async function triggerDownload(patientId: string, attachmentId: string): Promise<void> {
  const { url } = await fetchWithAuth<schemas.AttachmentDownloadResponse>(
    `/patients/${patientId}/attachments/${attachmentId}/download-url`,
  );
  window.location.href = url;
}

interface DocumentsSectionProps {
  patientId: string;
}

export function DocumentsSection({ patientId }: DocumentsSectionProps): JSX.Element {
  const t = useTranslations('patients.profile.attachments');
  const tCommon = useTranslations('common');
  const isMobile = useIsMobile();
  const [pendingDownloadId, setPendingDownloadId] = useState<string | null>(null);
  const [viewingAttachment, setViewingAttachment] = useState<schemas.AttachmentResponse | null>(
    null,
  );
  const [deletingAttachment, setDeletingAttachment] = useState<schemas.AttachmentResponse | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [focusDocumentsTitle, setFocusDocumentsTitle] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const { data: attachments, isPending, isError } = usePatientAttachments(patientId);
  const uploadAttachment = useUploadAttachment(patientId);
  const deleteAttachment = useDeleteAttachment(patientId);

  // After a successful delete the opener is gone: once the dialog has unmounted, move focus
  // to the section's title.
  useEffect(() => {
    if (!focusDocumentsTitle) return;
    document.getElementById(patientSectionDomId('documents'))?.querySelector('h2')?.focus();
    setFocusDocumentsTitle(false);
  }, [focusDocumentsTitle]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) uploadAttachment.mutate(file);
  }

  function handleDrop(event: DragEvent): void {
    event.preventDefault();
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

  async function handleDeleteConfirm(): Promise<void> {
    if (!deletingAttachment) return;
    setDeleteError(null);
    try {
      await deleteAttachment.mutateAsync(deletingAttachment.id);
      setDeletingAttachment(null);
      setFocusDocumentsTitle(true);
    } catch {
      setDeleteError(t('deleteError'));
    }
  }

  function closeDeleteDialog(): void {
    setDeletingAttachment(null);
    setDeleteError(null);
  }

  const openFilePicker = (): void => inputRef.current?.click();

  return (
    <>
      <PatientSection
        id={patientSectionDomId('documents')}
        title={t('documentsTitle')}
        badge={
          attachments ? (
            <Badge tone="neutral" size="sm">
              {attachments.length}
            </Badge>
          ) : null
        }
      >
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

        {isMobile ? (
          <Button
            variant="secondary"
            fullWidth
            onClick={openFilePicker}
            disabled={uploadAttachment.isPending}
            data-cy="attachment-select-btn"
          >
            <Icon name="upload" size={18} />
            {t('uploadButton')}
          </Button>
        ) : (
          <DocumentDropArea
            onDrop={handleDrop}
            onChoose={openFilePicker}
            disabled={uploadAttachment.isPending}
          />
        )}

        {uploadAttachment.isPending && (
          <InlineMessage kind="info" className="mt-[12px]">
            {t('uploading')}
          </InlineMessage>
        )}
        {uploadAttachment.isError && (
          <InlineMessage kind="error" className="mt-[12px]">
            {t('uploadError')}
          </InlineMessage>
        )}

        <div className="mt-[14px] flex flex-col">
          {isPending && <p className="m-0 text-[14px] text-pc-quiet">{t('loading')}</p>}
          {isError && <p className="m-0 text-[14px] text-pc-err">{t('loadingError')}</p>}
          {!isPending && !isError && attachments && attachments.length === 0 && (
            <p className="m-0 text-[14px] text-pc-quiet">{t('empty')}</p>
          )}
          {attachments?.map((att) => (
            <DocumentRow
              key={att.id}
              attachment={att}
              downloadPending={pendingDownloadId === att.id}
              onView={() => setViewingAttachment(att)}
              onDownload={() => void handleDownload(att.id)}
              onDelete={() => setDeletingAttachment(att)}
            />
          ))}
        </div>
      </PatientSection>

      {viewingAttachment && (
        <AttachmentViewerModal
          patientId={patientId}
          attachment={viewingAttachment}
          onClose={() => setViewingAttachment(null)}
        />
      )}

      {deletingAttachment && (
        <ConfirmDialog
          title={t('deleteTitle')}
          body={t.rich('deleteBody', {
            fileName: deletingAttachment.fileName,
            name: (chunks) => <bdi>{chunks}</bdi>,
          })}
          confirmLabel={t('delete')}
          cancelLabel={tCommon('cancel')}
          onConfirm={handleDeleteConfirm}
          onClose={closeDeleteDialog}
          {...(deleteError ? { error: deleteError } : {})}
          confirmAttrs={{ 'data-cy': 'confirm-delete-attachment' }}
        />
      )}
    </>
  );
}
