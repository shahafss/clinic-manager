'use client';

import {
  useEffect,
  useRef,
  type DialogHTMLAttributes,
  type JSX,
  type PointerEvent,
  type MouseEvent,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';

import clsx from 'clsx';

import { useMounted } from '@/lib/useMounted';

type DialogVariant = 'center' | 'fullscreen' | 'sheet';

interface DialogProps extends Omit<
  DialogHTMLAttributes<HTMLDialogElement>,
  'open' | 'onClose' | 'onCancel' | 'onClick' | 'onPointerDown'
> {
  readonly variant: DialogVariant;
  /** Width of the `center` variant: 520px (`md`), 440px (`sm`) or 960px (`lg`, the viewer). */
  readonly width?: 'md' | 'sm' | 'lg';
  readonly labelledBy: string;
  readonly onClose: () => void;
  /** Close on a click on the backdrop (details dialog and sheet only). */
  readonly closeOnBackdrop?: boolean;
  /** Focused after opening; without it the browser focuses the first focusable element. */
  readonly initialFocusRef?: RefObject<HTMLElement | null>;
}

const SCROLL_LOCK_CLASS = 'pc-dialog-open';

// Dialogs may overlap (a swap of content is one dialog, but a parent may stack two).
const scrollLock = { count: 0 };

function lockScroll(): void {
  scrollLock.count += 1;
  document.documentElement.classList.add(SCROLL_LOCK_CLASS);
}

function unlockScroll(): void {
  scrollLock.count = Math.max(0, scrollLock.count - 1);
  if (scrollLock.count === 0) document.documentElement.classList.remove(SCROLL_LOCK_CLASS);
}

const BASE =
  'pc-ui flex-col overflow-y-auto border-0 bg-white p-0 font-pc text-pc-body open:flex motion-reduce:animate-none';

const VARIANT_CLASSES: Record<DialogVariant, string> = {
  center:
    'm-auto max-h-[90vh] max-w-[calc(100%-32px)] rounded-pc-2xl shadow-pc-dialog animate-pc-dialog-in backdrop:bg-pc-overlay',
  fullscreen:
    'm-0 h-full max-h-none w-full max-w-none rounded-none animate-pc-dialog-in backdrop:bg-transparent',
  sheet:
    'mx-0 mb-0 mt-auto max-h-[85vh] w-full max-w-none rounded-b-none rounded-t-pc-3xl shadow-pc-dialog animate-pc-sheet-in backdrop:bg-pc-overlay',
};

const WIDTH_CLASSES: Record<'md' | 'sm' | 'lg', string> = {
  md: 'w-[520px]',
  sm: 'w-[440px]',
  lg: 'w-[min(960px,92vw)]',
};

export function Dialog({
  variant,
  width = 'md',
  labelledBy,
  onClose,
  closeOnBackdrop = false,
  initialFocusRef,
  className,
  children,
  ...rest
}: DialogProps): JSX.Element | null {
  const mounted = useMounted();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  const initialFocusRefRef = useRef(initialFocusRef);
  const pressedOnBackdropRef = useRef(false);
  const closingRef = useRef(false);

  useEffect(() => {
    onCloseRef.current = onClose;
    initialFocusRefRef.current = initialFocusRef;
  });

  // Opens once after mount. It must not depend on `variant`: that settles after mount on
  // phones and a change must only swap classes, not reopen the dialog.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!mounted || !dialog) return undefined;
    const opener = document.activeElement;
    closingRef.current = false;
    dialog.showModal();
    lockScroll();
    initialFocusRefRef.current?.current?.focus();
    return () => {
      closingRef.current = true;
      dialog.close();
      unlockScroll();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [mounted]);

  if (!mounted) return null;

  // The backdrop is whatever lies outside the dialog's own box: `target === currentTarget`
  // alone is also true for uncovered parts inside the box (grab bar sides, scrollbar, gaps).
  const isOutsideBox = (event: MouseEvent<HTMLDialogElement>): boolean => {
    const box = event.currentTarget.getBoundingClientRect();
    return (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    );
  };

  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>): void => {
    pressedOnBackdropRef.current = event.target === event.currentTarget && isOutsideBox(event);
  };

  const handleClick = (event: MouseEvent<HTMLDialogElement>): void => {
    const fullyOnBackdrop =
      pressedOnBackdropRef.current && event.target === event.currentTarget && isOutsideBox(event);
    pressedOnBackdropRef.current = false;
    if (closeOnBackdrop && variant !== 'fullscreen' && fullyOnBackdrop) onClose();
  };

  return createPortal(
    <dialog
      {...rest}
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        // A close request that cannot be stopped is reported once, by the `close` handler.
        if (!event.cancelable) return;
        event.preventDefault();
        onCloseRef.current();
      }}
      onClose={(event) => {
        // The browser closed the dialog by itself (a close request that `cancel` could not
        // stop). Tell the parent; if it keeps the dialog mounted, open it again.
        // A late event from the cleanup's own close() meets a dialog that is open again.
        if (closingRef.current || event.currentTarget.open) return;
        const dialog = event.currentTarget;
        onCloseRef.current();
        setTimeout(() => {
          if (!closingRef.current && dialog.isConnected && !dialog.open) dialog.showModal();
        }, 0);
      }}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      className={clsx(
        BASE,
        VARIANT_CLASSES[variant],
        variant === 'center' ? WIDTH_CLASSES[width] : null,
        className,
      )}
    >
      {variant === 'sheet' ? (
        <span
          aria-hidden="true"
          className="mx-auto mt-[8px] block h-[4px] w-[38px] shrink-0 rounded-full bg-pc-line"
        />
      ) : null}
      {children}
    </dialog>,
    document.body,
  );
}
