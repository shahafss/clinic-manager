/**
 * Returns true when a browser can safely render the given MIME type inline
 * inside an `<iframe sandbox="allow-same-origin">` — i.e. without triggering a
 * download dialog AND without giving the file's script content a route to run.
 *
 * Used by the M6.1 secure attachment viewer to decide whether to render a
 * "View" button next to "Download". The default policy is intentionally
 * conservative:
 *
 * - All raster image subtypes are inline-viewable (`image/jpeg`, `image/png`,
 *   `image/webp`, `image/gif`, future formats like `image/avif`).
 * - `application/pdf` is inline-viewable through the browser's built-in PDF
 *   viewer.
 * - `image/svg+xml` is **deliberately rejected** — SVG is an XML format that
 *   can carry `<script>` and is widely used as an XSS vector. The upload
 *   allowlist (`packages/shared/src/schemas/attachment.ts`
 *   `ALLOWED_ATTACHMENT_MIME_TYPES`) already excludes SVG; this helper
 *   double-guards the viewer in case the upload list ever expands.
 *
 * Anything else — including text, HTML, video, audio, and arbitrary
 * application types — is rejected. New formats must be added explicitly.
 */
export function isInlineViewableMime(mimeType: string): boolean {
  if (mimeType.length === 0) return false;
  if (mimeType === 'application/pdf') return true;
  if (mimeType === 'image/svg+xml') return false;
  return mimeType.startsWith('image/');
}
