import { isInlineViewableMime } from './isInlineViewableMime';

describe('isInlineViewableMime', () => {
  describe('accepts the allowlisted inline-viewable MIME types', () => {
    // Every member of ALLOWED_ATTACHMENT_MIME_TYPES (verified T158) must
    // return true so the View button renders on every uploadable file.
    it.each(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'] as const)(
      'returns true for %s',
      (mime) => {
        expect(isInlineViewableMime(mime)).toBe(true);
      },
    );
  });

  describe('rejects SVG even though it starts with image/', () => {
    it('returns false for image/svg+xml (SVG can carry script)', () => {
      // SVG is deliberately NOT in the upload allowlist either; if it ever
      // gets added, this test must be revisited at the same time.
      expect(isInlineViewableMime('image/svg+xml')).toBe(false);
    });
  });

  describe('rejects non-viewable types', () => {
    it.each([
      'text/html',
      'text/plain',
      'application/octet-stream',
      'application/zip',
      'application/x-msdownload',
      'video/mp4',
      'audio/mpeg',
    ] as const)('returns false for %s', (mime) => {
      expect(isInlineViewableMime(mime)).toBe(false);
    });
  });

  describe('defensive cases', () => {
    it('returns false for an empty string', () => {
      expect(isInlineViewableMime('')).toBe(false);
    });

    it('returns false for a string that only resembles a prefix', () => {
      expect(isInlineViewableMime('image')).toBe(false);
      expect(isInlineViewableMime('application')).toBe(false);
    });

    it('returns true for an arbitrary image/* subtype that is not SVG', () => {
      // Future-proofing: a new browser-native raster format added to the
      // upload allowlist should automatically work in the viewer.
      expect(isInlineViewableMime('image/avif')).toBe(true);
      expect(isInlineViewableMime('image/heic')).toBe(true);
    });
  });
});
