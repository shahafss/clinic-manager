'use client';

import { type schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type JSX } from 'react';

import { useObjectUrlForBlob } from '@/lib/useObjectUrlForBlob';

import { useAttachmentViewUrl } from '../../api/useAttachmentViewUrl';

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
 *  5. Render the `blob:` URL by MIME type:
 *     - **Images** (`image/*`) → `<img>`. `<img>` cannot execute scripts,
 *       so it gives us security for free with better UX than an iframe.
 *     - **PDFs** (`application/pdf`) → `<iframe>` WITHOUT `sandbox`.
 *       Chrome's built-in PDF viewer runs as an internal plugin; the
 *       `sandbox` attribute blocks plugins, so a sandboxed iframe renders
 *       "This page has been blocked by Chrome" instead of the PDF.
 *       Dropping `sandbox` is safe here because (a) the MIME type is
 *       enforced server-side by `ALLOWED_ATTACHMENT_MIME_TYPES` (no SVG,
 *       no HTML, no arbitrary application/*), (b) the URL is a `blob:`
 *       under our origin, and (c) Chrome's PDF viewer is already a
 *       process-isolated, sandboxed renderer.
 *     `referrerpolicy="no-referrer"` stays on the iframe as
 *     defense-in-depth against any subsequent navigation.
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
  const t = useTranslations('patients.profile.attachments');
  const tCommon = useTranslations('common');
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
      className="w-[min(960px,92vw)] h-[min(80vh,720px)] p-0 border-none rounded-md bg-surface-2 shadow-lg text-ink overflow-hidden backdrop:bg-[rgba(15,23,42,0.55)] backdrop:backdrop-blur-[2px]"
      onClick={handleDialogClick}
      data-cy="attachment-viewer-modal"
    >
      <header className="flex items-center justify-between gap-3 py-3 px-4 border-b border-line">
        <h2 className="text-base font-semibold m-0 whitespace-nowrap overflow-hidden text-ellipsis">
          {attachment.fileName}
        </h2>
        <button
          type="button"
          className="text-xl leading-none bg-transparent border-none text-ink-2 cursor-pointer py-1 px-2 rounded-sm hover:text-ink hover:bg-surface-3 focus-visible:text-ink focus-visible:bg-surface-3"
          onClick={onClose}
          aria-label={t('closeViewer')}
          data-cy="attachment-viewer-close"
        >
          ×
        </button>
      </header>
      <div className="h-[calc(100%-56px)] flex items-stretch justify-stretch bg-surface-3">
        {(isPending || (!blob && !fetchError)) && (
          <p className="m-auto text-sm text-ink-2">{tCommon('loading')}</p>
        )}
        {fetchError && (
          <p className="m-auto text-sm text-status-alert">
            {t('loadError', { error: fetchError })}
          </p>
        )}
        {objectUrl && attachment.mimeType.startsWith('image/') && (
          // <img> can't execute scripts — security comes for free; better
          // sizing UX than an iframe wrapping the same bytes.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={objectUrl}
            alt={attachment.fileName}
            className="max-w-full max-h-full w-auto h-auto object-contain m-auto bg-surface-2"
            data-cy="attachment-viewer-image"
          />
        )}
        {objectUrl && !attachment.mimeType.startsWith('image/') && (
          // No `sandbox` — Chrome's native PDF viewer is a plugin and the
          // sandbox attribute blocks plugins. See the component header for
          // the full security rationale.
          <iframe
            src={objectUrl}
            title={attachment.fileName}
            className="w-full h-full border-none bg-surface-2"
            referrerPolicy="no-referrer"
            data-cy="attachment-viewer-iframe"
          />
        )}
      </div>
    </dialog>
  );
}
