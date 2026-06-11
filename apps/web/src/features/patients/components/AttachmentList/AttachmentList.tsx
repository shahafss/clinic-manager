'use client';

import { schemas } from '@clinic/shared';
// Subpath import — the root `@clinic/utils` barrel pulls `node:crypto` via
// the `storage/` module, which fails the Next.js client bundle build.
import { isInlineViewableMime } from '@clinic/utils/attachment';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { fetchWithAuth } from '@/lib/dashboard-api';

import { usePatientAttachments } from '../../api/usePatientAttachments';
import { AttachmentViewerModal } from '../AttachmentViewerModal/AttachmentViewerModal';

interface AttachmentListProps {
  patientId: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function mimeIcon(mimeType: string): string {
  if (mimeType.startsWith('image/')) return '🖼';
  if (mimeType === 'application/pdf') return '📄';
  return '📎';
}

/**
 * Asks the API for a fresh short-lived presigned GET URL, then assigns it to
 * `window.location.href`. We can't put the presigned URL on an `<a href>` at
 * render time because (a) it would leak through history/network logs even when
 * unused, and (b) the JWT in our auth flow lives only in memory, so the
 * authed `GET …/download-url` call must run at click time.
 */
async function triggerDownload(patientId: string, attachmentId: string): Promise<void> {
  const { url } = await fetchWithAuth<schemas.AttachmentDownloadResponse>(
    `/patients/${patientId}/attachments/${attachmentId}/download-url`,
  );
  window.location.href = url;
}

export function AttachmentList({ patientId }: AttachmentListProps): JSX.Element {
  const t = useTranslations('patients.profile.attachments');
  const { data: attachments, isPending, isError } = usePatientAttachments(patientId);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [viewingAttachment, setViewingAttachment] = useState<schemas.AttachmentResponse | null>(
    null,
  );

  async function handleDownload(attachmentId: string): Promise<void> {
    setPendingId(attachmentId);
    try {
      await triggerDownload(patientId, attachmentId);
    } finally {
      setPendingId(null);
    }
  }

  if (isPending) return <p className="text-sm text-ink-2">{t('loading')}</p>;
  if (isError) return <p className="text-sm text-ink-2">{t('loadingError')}</p>;
  if (!attachments || attachments.length === 0) {
    return <p className="text-sm text-ink-2">{t('empty')}</p>;
  }

  return (
    <>
      <ul className="list-none p-0 m-0 flex flex-col gap-2">
        {attachments.map((att) => (
          <li
            key={att.id}
            className="flex items-center gap-3 py-2 px-3 border border-line rounded-sm bg-surface-2"
            data-cy="attachment-item"
          >
            <span className="text-[1.1rem] leading-none" aria-hidden="true">
              {mimeIcon(att.mimeType)}
            </span>
            <span className="flex-1 text-sm text-ink whitespace-nowrap overflow-hidden text-ellipsis">
              {att.fileName}
            </span>
            <span className="text-xs text-ink-2 whitespace-nowrap">
              {formatBytes(att.sizeBytes)}
            </span>
            {isInlineViewableMime(att.mimeType) && (
              <button
                type="button"
                className="text-xs text-terra bg-transparent border-0 p-0 cursor-pointer no-underline whitespace-nowrap hover:underline"
                data-cy="attachment-view"
                onClick={() => setViewingAttachment(att)}
              >
                {t('view')}
              </button>
            )}
            <button
              type="button"
              className="text-xs text-terra bg-transparent border-0 p-0 cursor-pointer no-underline whitespace-nowrap enabled:hover:underline disabled:opacity-60 disabled:cursor-progress"
              data-cy="attachment-download"
              onClick={() => void handleDownload(att.id)}
              disabled={pendingId === att.id}
            >
              {pendingId === att.id ? t('preparing') : t('download')}
            </button>
          </li>
        ))}
      </ul>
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
