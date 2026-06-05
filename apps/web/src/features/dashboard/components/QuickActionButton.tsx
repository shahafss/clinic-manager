'use client';

import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/routing';
import type { IconName } from '../atoms/Icon';
import { Icon } from '../atoms/Icon';
import styles from './QuickActionButton.module.css';

interface QuickActionButtonProps {
  icon: IconName;
  /** i18n key relative to the 'dashboard' namespace. */
  labelKey: string;
  /** Locale-agnostic href for navigation actions (renders an <a>). */
  href?: string;
  /** Click handler for in-page actions (renders a <button>). Takes precedence over href. */
  onClick?: () => void;
  primary?: boolean;
  /** Optional test hook. */
  testId?: string;
}

export function QuickActionButton({
  icon,
  labelKey,
  href,
  onClick,
  primary = false,
  testId,
}: QuickActionButtonProps): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;
  const className = `${styles.button} ${primary ? styles.primary : styles.secondary} cm-lift`;

  const inner = (
    <>
      <Icon name={icon} size={17} stroke={2.1} aria-hidden />
      <span>{t(labelKey)}</span>
    </>
  );

  // In-page action → real <button>; navigation action → <Link>.
  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick} data-testid={testId}>
        {inner}
      </button>
    );
  }

  return (
    <Link href={href ?? '#'} className={className} data-testid={testId}>
      {inner}
    </Link>
  );
}
