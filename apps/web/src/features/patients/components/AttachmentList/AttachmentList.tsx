'use client';

import { schemas } from '@clinic/shared';
import { useState } from 'react';

import { fetchWithAuth } from '@/lib/dashboard-api';

import { usePatientAttachments } from '../../api/usePatientAttachments';

import styles from './AttachmentList.module.css';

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
  const { data: attachments, isPending, isError } = usePatientAttachments(patientId);
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function handleClick(attachmentId: string): Promise<void> {
    setPendingId(attachmentId);
    try {
      await triggerDownload(patientId, attachmentId);
    } finally {
      setPendingId(null);
    }
  }

  if (isPending) return <p className={styles.state}>Loading attachments…</p>;
  if (isError) return <p className={styles.state}>Failed to load attachments.</p>;
  if (!attachments || attachments.length === 0) {
    return <p className={styles.empty}>No attachments yet.</p>;
  }

  return (
    <ul className={styles.list}>
      {attachments.map((att) => (
        <li key={att.id} className={styles.item} data-cy="attachment-item">
          <span className={styles.icon} aria-hidden="true">
            {mimeIcon(att.mimeType)}
          </span>
          <span className={styles.name}>{att.fileName}</span>
          <span className={styles.size}>{formatBytes(att.sizeBytes)}</span>
          <button
            type="button"
            className={styles.download}
            data-cy="attachment-download"
            onClick={() => void handleClick(att.id)}
            disabled={pendingId === att.id}
          >
            {pendingId === att.id ? 'Preparing…' : 'Download'}
          </button>
        </li>
      ))}
    </ul>
  );
}
