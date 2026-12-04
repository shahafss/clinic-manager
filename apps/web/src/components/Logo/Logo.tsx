import { Link } from '@/i18n/routing';

import type { JSX } from 'react';

interface LogoProps {
  readonly size?: 'sm' | 'md' | 'lg';
}

export function Logo({ size = 'md' }: LogoProps): JSX.Element {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2 no-underline text-inherit focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2 focus-visible:rounded-sm"
      aria-label="Clinic Manager — home"
      data-size={size}
      data-testid="logo"
    >
      <svg
        className="shrink-0 group-data-[size=sm]:w-[1.25rem] group-data-[size=sm]:h-[1.25rem] group-data-[size=lg]:w-[2rem] group-data-[size=lg]:h-[2rem]"
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="28" height="28" rx="7" fill="var(--terra)" />
        <path d="M14 7v14M7 14h14" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="font-bold text-lg text-ink tracking-normal group-data-[size=sm]:text-sm group-data-[size=lg]:text-xl">
        Clinic Manager
      </span>
    </Link>
  );
}
