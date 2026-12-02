import type { ReactNode } from 'react';

/**
 * Shared next-intl rich-text tag map for every homepage section.
 * `<b>` is plum emphasis; `<ltr>` isolates left-to-right fragments (FR-028).
 */
export const RICH_TEXT_TAGS = {
  b: (chunks: ReactNode) => <b className="font-semibold text-pc-plum">{chunks}</b>,
  ltr: (chunks: ReactNode) => <bdi dir="ltr">{chunks}</bdi>,
};
