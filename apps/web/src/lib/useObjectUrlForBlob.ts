'use client';

import { useEffect, useState } from 'react';

/**
 * Wraps `URL.createObjectURL` / `URL.revokeObjectURL` for a single React-owned
 * `Blob`. The returned object URL is a `blob:<origin>/<uuid>` opaque to the
 * browser address bar and history.
 *
 * Lifecycle:
 *
 * - When `blob` is non-null, an object URL is created and returned.
 * - When `blob` changes or the component unmounts, the previous object URL is
 *   revoked (the underlying bytes become eligible for GC) and the state is
 *   cleared.
 *
 * Used by `AttachmentViewerModal` (M6.1 secure PHI viewer) to ensure the
 * `blob:` URL — and therefore the PHI bytes the renderer is holding open —
 * does not outlive the modal.
 */
export function useObjectUrlForBlob(blob: Blob | null): string | null {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setObjectUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(blob);
    setObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setObjectUrl(null);
    };
  }, [blob]);

  return objectUrl;
}
