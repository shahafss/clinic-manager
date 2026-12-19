import type { ReactNode, JSX } from 'react';

interface FaqItemProps {
  readonly question: ReactNode;
  readonly answer: ReactNode;
  readonly defaultOpen?: boolean;
}

/** One question as a native disclosure: no client JavaScript. */
export function FaqItem({ question, answer, defaultOpen = false }: FaqItemProps): JSX.Element {
  return (
    <details
      data-testid="faq-item"
      open={defaultOpen}
      className="group rounded-[6px] bg-white shadow-pc-card"
    >
      <summary className="flex cursor-pointer list-none items-center gap-[16px] px-[24px] py-[20px] text-[18px] font-semibold text-pc-plum [&::-webkit-details-marker]:hidden">
        <span>{question}</span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
          className="ms-auto block flex-none text-pc-teal-ink transition-transform duration-[220ms] group-open:rotate-45"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </summary>
      <p className="mx-0 mb-0 mt-0 max-w-[680px] px-[24px] pb-[22px] text-[16px] leading-[1.65]">
        {answer}
      </p>
    </details>
  );
}
