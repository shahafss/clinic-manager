'use client';

import { type schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useState, type JSX } from 'react';

import { Button } from '@/components/ui/Button/Button';
import { Dialog } from '@/components/ui/Dialog/Dialog';
import { Icon } from '@/components/ui/Icon/Icon';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { Spinner } from '@/components/ui/Spinner/Spinner';
import { useObjectUrlForBlob } from '@/lib/useObjectUrlForBlob';

import { useAttachmentViewUrl } from '../../api/useAttachmentViewUrl';

interface AttachmentViewerModalProps {
  patientId: string;
  attachment: schemas.AttachmentResponse;
  onClose: () => void;
}

/**
 * Secure in-app PHI viewer modal (M6.1), rendered on the shared `Dialog`.
 *
 * Lifecycle:
 *
 *  1. On mount: the shared `Dialog` opens the native `<dialog>` via `showModal()`, so it
 *     inherits focus-trap, Escape-to-close, scroll lock and focus return.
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
 * Every close path — × button, Escape, backdrop click — calls `onClose`; the parent then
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
  const titleId = useId();
  const [blob, setBlob] = useState<Blob | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const { data, isPending } = useAttachmentViewUrl(patientId, attachment.id, true);
  const objectUrl = useObjectUrlForBlob(blob);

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

  return (
    <Dialog
      variant="center"
      width="lg"
      closeOnBackdrop
      labelledBy={titleId}
      onClose={onClose}
      className="h-[min(80vh,720px)]"
      data-cy="attachment-viewer-modal"
    >
      <header className="flex shrink-0 items-center justify-between gap-[12px] border-0 border-b border-solid border-pc-hair px-[18px] py-[10px]">
        <h2
          id={titleId}
          title={attachment.fileName}
          className="m-0 min-w-0 truncate text-[16px] font-semibold text-pc-plum"
        >
          <bdi>{attachment.fileName}</bdi>
        </h2>
        <Button
          variant="quiet"
          iconOnly
          onClick={onClose}
          aria-label={t('closeViewer')}
          data-cy="attachment-viewer-close"
        >
          <Icon name="x" size={20} />
        </Button>
      </header>
      <div className="flex min-h-0 flex-1 items-stretch justify-stretch bg-pc-fill">
        {(isPending || (!blob && !fetchError)) && (
          <div className="m-auto">
            <Spinner size="lg" tone="teal" label={tCommon('loading')} />
          </div>
        )}
        {fetchError && (
          <InlineMessage kind="error" className="m-auto">
            {t('loadError', { error: fetchError })}
          </InlineMessage>
        )}
        {objectUrl && attachment.mimeType.startsWith('image/') && (
          // <img> can't execute scripts — security comes for free; better
          // sizing UX than an iframe wrapping the same bytes.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={objectUrl}
            alt={attachment.fileName}
            className="m-auto h-auto max-h-full w-auto max-w-full object-contain"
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
            className="h-full w-full border-0 bg-white"
            referrerPolicy="no-referrer"
            data-cy="attachment-viewer-iframe"
          />
        )}
      </div>
    </Dialog>
  );
}
