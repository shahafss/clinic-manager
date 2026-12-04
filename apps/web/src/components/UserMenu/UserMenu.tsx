'use client';

import { useCallback, useEffect, useRef, useState, type JSX } from 'react';

import clsx from 'clsx';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { apiFetch } from '@/lib/api-client';
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/api/useCurrentUser';
import { clearAccessToken } from '@/lib/dashboard-api';
import { useRouter } from '@/i18n/routing';
import { Avatar } from '@/components/Avatar/Avatar';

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
    queryClient.setQueryData(CURRENT_USER_QUERY_KEY, null);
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

  const menuItemBase =
    'block w-full py-3 px-4 bg-transparent border-0 text-start text-sm text-ink cursor-pointer transition-colors duration-fast hover:bg-surface-3 focus-visible:bg-surface-3 focus-visible:outline-none';

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        className="bg-transparent border-0 p-0 cursor-pointer rounded-full flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('openMenu')}
      >
        <Avatar email={email} />
      </button>

      {open && (
        <div
          className="absolute top-[calc(100%+8px)] end-0 min-w-[12rem] bg-surface border border-line rounded-md shadow-md z-overlay overflow-hidden"
          role="menu"
          data-testid="user-menu"
        >
          <div className="py-3 px-4 text-sm text-ink-2 border-b border-line whitespace-nowrap overflow-hidden text-ellipsis">
            {email}
          </div>
          <hr className="m-0 border-0 border-t border-line" />
          <button type="button" className={menuItemBase} role="menuitem" onClick={close}>
            {t('profile')}
          </button>
          <button type="button" className={menuItemBase} role="menuitem" onClick={close}>
            {t('settings')}
          </button>
          <button
            type="button"
            className={clsx(menuItemBase, 'text-status-alert border-t border-line')}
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
