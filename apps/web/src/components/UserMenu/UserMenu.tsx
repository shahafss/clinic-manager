'use client';

import { useCallback, useEffect, useRef, useState, type JSX } from 'react';

import clsx from 'clsx';
import { useTranslations } from 'next-intl';

import { useSignOut } from '@/features/auth/api/useSignOut';
import { Avatar } from '@/components/Avatar/Avatar';
import { Icon } from '@/components/ui/Icon/Icon';

interface UserMenuProps {
  readonly email: string;
}

export function UserMenu({ email }: UserMenuProps): JSX.Element {
  const t = useTranslations('header.menu');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  const signOut = useSignOut();

  const handleSignOut = useCallback(async () => {
    close();
    await signOut();
  }, [close, signOut]);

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
    'flex h-[38px] w-full items-center gap-[10px] rounded-[7px] border-0 bg-transparent px-[10px] text-start font-pc text-[14px] text-pc-body cursor-pointer transition-colors duration-150 hover:bg-pc-fill focus-visible:bg-pc-fill active:bg-pc-fill-2';

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        className="flex cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 transition-opacity duration-150 hover:opacity-85 active:opacity-70"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('openMenu')}
      >
        <Avatar email={email} />
      </button>

      {open && (
        <div
          className="absolute end-0 top-[calc(100%+8px)] z-[100] min-w-[230px] rounded-pc-lg bg-white p-[6px] font-pc shadow-pc-pop"
          role="menu"
          data-testid="user-menu"
        >
          <div
            className="truncate px-[10px] py-[8px] text-[13px] text-pc-quiet"
            dir="ltr"
            title={email}
          >
            {email}
          </div>
          <hr className="mx-0 my-[4px] border-0 border-t border-solid border-pc-hair" />
          <button type="button" className={menuItemBase} role="menuitem" onClick={close}>
            <Icon name="user" size={18} />
            {t('profile')}
          </button>
          <button type="button" className={menuItemBase} role="menuitem" onClick={close}>
            <Icon name="gear" size={18} />
            {t('settings')}
          </button>
          <hr className="mx-0 my-[4px] border-0 border-t border-solid border-pc-hair" />
          <button
            type="button"
            className={clsx(menuItemBase, 'text-pc-err')}
            role="menuitem"
            onClick={() => void handleSignOut()}
          >
            <Icon name="signout" size={18} />
            {t('signOut')}
          </button>
        </div>
      )}
    </div>
  );
}
