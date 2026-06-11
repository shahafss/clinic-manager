import { date } from '@clinic/utils';

import { Logo } from '@/components/Logo/Logo';

const CURRENT_YEAR = date.getCurrentYear();

export function SiteFooter(): JSX.Element {
  return (
    <footer className="bg-surface border-t border-line py-6 px-5">
      <div className="max-w-[var(--section-max-width)] mx-auto flex items-center gap-4 flex-wrap max-sm:flex-col max-sm:items-start max-sm:gap-3">
        <Logo size="sm" />
        <p className="text-sm text-ink-2 m-0 flex-1">
          &copy; {CURRENT_YEAR} Clinic Manager. All rights reserved.
        </p>
        <nav className="flex gap-4" aria-label="Footer navigation">
          <a
            href="/privacy"
            className="text-sm text-ink-2 no-underline transition-[color] duration-fast hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2 focus-visible:rounded-sm"
          >
            Privacy
          </a>
          <a
            href="/terms"
            className="text-sm text-ink-2 no-underline transition-[color] duration-fast hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2 focus-visible:rounded-sm"
          >
            Terms
          </a>
          <a
            href="/contact"
            className="text-sm text-ink-2 no-underline transition-[color] duration-fast hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2 focus-visible:rounded-sm"
          >
            Contact
          </a>
        </nav>
      </div>
    </footer>
  );
}
