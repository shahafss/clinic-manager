/**
 * Reduces an arbitrary uploaded file name to a safe object-storage segment:
 * strips any directory components (path-traversal safe), replaces unsafe
 * characters, removes leading dots, and caps the length.
 */
export function sanitizeFileName(fileName: string): string {
  const baseName = fileName.trim().replace(/^.*[/\\]/, '');
  const cleaned = baseName.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^\.+/, '');
  return cleaned.slice(0, 128) || 'file';
}
