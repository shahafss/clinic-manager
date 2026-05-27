import { Link } from '@/i18n/routing';

import styles from './Logo.module.css';

interface LogoProps {
  readonly size?: 'sm' | 'md' | 'lg';
}

export function Logo({ size = 'md' }: LogoProps): JSX.Element {
  return (
    <Link
      href="/"
      className={styles.root}
      aria-label="Clinic Manager — home"
      data-size={size}
      data-testid="logo"
    >
      <svg
        className={styles.mark}
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="28" height="28" rx="7" fill="var(--color-primary-500)" />
        <path
          d="M14 7v14M7 14h14"
          stroke="var(--color-button-fg)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <span className={styles.wordmark}>Clinic Manager</span>
    </Link>
  );
}
