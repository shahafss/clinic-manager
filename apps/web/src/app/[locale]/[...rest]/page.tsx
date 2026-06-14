import { notFound } from 'next/navigation';

// Catch-all for unmatched routes under /[locale]/*. Calls notFound() so
// unknown URLs are handled by the localized not-found.tsx instead of the
// Next.js default 404, keeping branding consistent.
export default function CatchAllPage(): never {
  notFound();
}
