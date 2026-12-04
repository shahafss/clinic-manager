import type { ReactNode, JSX } from 'react';

export type MarketingIconName =
  | 'calendar'
  | 'records'
  | 'summaries'
  | 'reminders'
  | 'receipts'
  | 'assistant'
  | 'separation'
  | 'signIn'
  | 'documents'
  | 'connection';

const ICON_PATHS: Readonly<Record<MarketingIconName, ReactNode>> = {
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  records: (
    <>
      <circle cx="9" cy="8.5" r="3.5" />
      <path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 5.2a3.5 3.5 0 010 6.6M18.5 14.8c1.7.8 2.7 2.5 3 5.2" />
    </>
  ),
  summaries: <path d="M6 3h9l4 4v14H6zM14.5 3v4.5H19M9 12h7M9 16h5" />,
  reminders: <path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 2h-15zM10 21h4" />,
  receipts: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />,
  assistant: (
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z" />
  ),
  separation: (
    <>
      <rect x="3.5" y="4" width="7" height="16" rx="2" />
      <rect x="13.5" y="4" width="7" height="16" rx="2" />
    </>
  ),
  signIn: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 018 0v2.5" />
    </>
  ),
  documents: (
    <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />
  ),
  connection: (
    <path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6zM9 12l2.2 2.2L15.5 10" />
  ),
};

interface MarketingIconProps {
  readonly name: MarketingIconName;
  /** Rendered width and height in px (reference: 22 for capabilities, 20 for security). */
  readonly size?: number;
}

/** Decorative line icon from the approved reference. */
export function MarketingIcon({ name, size = 22 }: MarketingIconProps): JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="block flex-none"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}
