'use client';

import { type schemas } from '@clinic/shared';
import { useEffect, useRef, useState } from 'react';

import { useObjectUrlForBlob } from '@/lib/useObjectUrlForBlob';

import { useAttachmentViewUrl } from '../../api/useAttachmentViewUrl';

import styles from './AttachmentViewerModal.module.css';

interface AttachmentViewerModalProps {
  patientId: string;
  attachment: schemas.AttachmentResponse;
  onClose: () => void;
}

/**
 * Secure in-app PHI viewer modal (M6.1).
 *
 * Lifecycle:
 *
 *  1. On mount: open the native `<dialog>` via `showModal()` so it inherits
 *     focus-trap, Escape-to-close, and backdrop behaviors for free.
 *  2. Fetch a 60-second presigned URL via `useAttachmentViewUrl`. This call
 *     writes the `AuditLog` row server-side BEFORE returning the URL.
 *  3. `fetch()` the URL into a `Blob` — the presigned URL is consumed once
 *     and never assigned to `window.location` or an `<a href>`, so it never
 *     enters browser history.
 *  4. Pipe the `Blob` through `useObjectUrlForBlob`, which mints a
 *     `blob:<origin>/<uuid>` URL opaque to history and revokes it on unmount.
 *  5. Render the `blob:` URL into an `<iframe sandbox="allow-same-origin"
 *     referrerpolicy="no-referrer">` — sandbox blocks any script the file
 *     might carry (defensive against unknown PDF / image quirks) and the
 *     referrer policy prevents the storage URL from leaking through any
 *     subsequent navigation inside the iframe.
 *
 * Every close path — × button, Escape, backdrop click, parent state — funnels
 * through the dialog's `close` event, which calls `onClose`; the parent then
 * unmounts the component, which triggers `useObjectUrlForBlob` cleanup and
 * drops the `Blob` reference. The PHI bytes become GC-eligible.
 */
export function AttachmentViewerModal({
  patientId,
  attachment,
  onClose,
}: AttachmentViewerModalProps): JSX.Element {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const { data, isPending } = useAttachmentViewUrl(patientId, attachment.id, true);
  const objectUrl = useObjectUrlForBlob(blob);

  // Open the dialog imperatively and wire the native `close` event to the
  // onClose prop. This covers Escape, the × button, AND backdrop click.
  // We deliberately do NOT call `dlg.close()` in the cleanup: cleanup fires
  // during React Strict Mode's double-invoke, and `close()` would dispatch
  // the `close` event → `onClose()` → parent unmounts the modal → strict
  // mode's re-mount would have nothing to remount. Closing is the parent's
  // responsibility (it unmounts the modal, which unmounts the dialog).
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return undefined;
    if (!dlg.open) dlg.showModal();
    const handleClose = (): void => onClose();
    dlg.addEventListener('close', handleClose);
    return () => {
      dlg.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  // Fetch the file bytes into a Blob once the URL is available. AbortController
  // makes the in-flight request idempotent against fast remounts / unmounts.
  useEffect(() => {
    if (!data?.url) return undefined;
    const controller = new AbortController();
    fetch(data.url, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = await res.blob();
        if (!controller.signal.aborted) setBlob(body);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!controller.signal.aborted) {
          setFetchError(err instanceof Error ? err.message : 'Failed to load file');
        }
      });
    return () => {
      controller.abort();
      setBlob(null);
    };
  }, [data?.url]);

  // Backdrop click: native <dialog> reports a click on the dialog element
  // itself (not on inner content) when the user clicks the backdrop. Close
  // by calling `close()` so the standard `close` event fires.
  function handleDialogClick(event: React.MouseEvent<HTMLDialogElement>): void {
    if (event.target === dialogRef.current) {
      dialogRef.current.close();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onClick={handleDialogClick}
      data-cy="attachment-viewer-modal"
    >
      <header className={styles.header}>
        <h2 className={styles.title}>{attachment.fileName}</h2>
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close viewer"
          data-cy="attachment-viewer-close"
        >
          ×
        </button>
      </header>
      <div className={styles.body}>
        {(isPending || (!blob && !fetchError)) && <p className={styles.state}>Loading…</p>}
        {fetchError && <p className={styles.error}>Could not load file: {fetchError}</p>}
        {objectUrl && (
          <iframe
            src={objectUrl}
            title={attachment.fileName}
            className={styles.iframe}
            sandbox="allow-same-origin"
            referrerPolicy="no-referrer"
            data-cy="attachment-viewer-iframe"
          />
        )}
      </div>
    </dialog>
  );
}
