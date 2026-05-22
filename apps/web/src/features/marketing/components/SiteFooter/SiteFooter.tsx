import { date } from '@clinic/utils';

import { Logo } from '@/components/Logo/Logo';

import styles from './SiteFooter.module.css';

const CURRENT_YEAR = date.getCurrentYear();

export function SiteFooter(): JSX.Element {
  return (
    <footer className={styles.root}>
      <div className={styles.inner}>
        <Logo size="sm" />
        <p className={styles.copy}>&copy; {CURRENT_YEAR} Clinic Manager. All rights reserved.</p>
        <nav className={styles.nav} aria-label="Footer navigation">
          <a href="/privacy" className={styles.link}>
            Privacy
          </a>
          <a href="/terms" className={styles.link}>
            Terms
          </a>
          <a href="/contact" className={styles.link}>
            Contact
          </a>
        </nav>
      </div>
    </footer>
  );
}
