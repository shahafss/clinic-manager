'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { apiFetch } from '@/lib/api-client';
import { clearAccessToken } from '@/lib/dashboard-api';
import { useRouter } from '@/i18n/routing';
import { Avatar } from '@/components/Avatar/Avatar';

import styles from './UserMenu.module.css';

interface UserMenuProps {
  readonly email: string;
}

export function UserMenu({ email }: UserMenuProps): JSX.Element {
  const t = useTranslations('header.menu');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const router = useRouter();

  const close = useCallback(() => setOpen(false), []);

  const handleSignOut = useCallback(async () => {
    close();
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {
      // Ignore errors — the server-side cookie is cleared regardless.
    });
    clearAccessToken();
    // Null the user entry before navigating so useCurrentUser resolves to
    // undefined immediately, flipping SiteHeader to "Sign in" in this render.
    // queryClient.clear() alone leaves the key absent, which React Query treats
    // as "loading" rather than "no user", so the header wouldn't react.
    queryClient.setQueryData(['auth', 'me'], null);
    queryClient.clear();
    router.push('/');
  }, [close, queryClient, router]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent): void {
      if (e.key === 'Escape') close();
    }

    function handleClick(e: MouseEvent): void {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        close();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClick);
    };
  }, [open, close]);

  return (
    <div className={styles.root} ref={containerRef}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('openMenu')}
      >
        <Avatar email={email} />
      </button>

      {open && (
        <div className={styles.popover} role="menu" data-testid="user-menu">
          <div className={styles.popoverEmail}>{email}</div>
          <hr className={styles.divider} />
          <button type="button" className={styles.menuItem} role="menuitem" onClick={close}>
            {t('profile')}
          </button>
          <button type="button" className={styles.menuItem} role="menuitem" onClick={close}>
            {t('settings')}
          </button>
          <button
            type="button"
            className={`${styles.menuItem} ${styles.menuItemSignOut}`}
            role="menuitem"
            onClick={() => void handleSignOut()}
          >
            {t('signOut')}
          </button>
        </div>
      )}
    </div>
  );
}
