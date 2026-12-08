'use client';

import { useEffect, useRef, type JSX } from 'react';

import { useTranslations } from 'next-intl';

import { type Locale } from '@clinic/shared';

import { DrawerAppContent } from '@/components/AppHeader/DrawerAppContent';
import { DrawerGuestContent } from '@/components/AppHeader/DrawerGuestContent';

export interface MobileNavDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly currentLocale: Locale;
  readonly variant: 'guest' | 'app';
  /** The signed-in user's email; only the `app` variant shows it. */
  readonly email?: string | null | undefined;
}

/**
 * The one drawer dialog for both header sets (one component, one design): a
 * white panel on the logical end side. The guest variant renders 014's content,
 * the app variant the six links, language switch, email and sign out.
 */
export function MobileNavDrawer({
  open,
  onClose,
  currentLocale,
  variant,
  email,
}: MobileNavDrawerProps): JSX.Element {
  const tHeader = useTranslations('header');
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }

    const handleCancel = (event: Event): void => {
      event.preventDefault();
      onClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, [open, onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="p-0 border-0 bg-transparent m-0 inset-0 w-screen max-w-[100vw] h-screen max-h-screen overflow-hidden backdrop:bg-pc-overlay"
      data-testid="mobile-nav-drawer"
      data-guest={variant === 'guest' ? '' : undefined}
      aria-label={tHeader('mobile.dialogLabel')}
      onClick={(event) => {
        // Native <dialog> click-on-backdrop closes the drawer.
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      {/* Panel: slides in from the logical end; end-0 is right in LTR, left in RTL */}
      <div
        className="pc-ui fixed top-0 end-0 flex h-screen w-[min(20rem,90vw)] flex-col gap-[20px] border-0 border-s border-solid border-pc-hair bg-white p-[14px] ltr:animate-pc-drawer-in-right rtl:animate-pc-drawer-in-left motion-reduce:animate-none"
        onClick={(e) => e.stopPropagation()}
      >
        {variant === 'guest' ? (
          <DrawerGuestContent currentLocale={currentLocale} onClose={onClose} />
        ) : email ? (
          <DrawerAppContent email={email} currentLocale={currentLocale} onClose={onClose} />
        ) : null}
      </div>
    </dialog>
  );
}
