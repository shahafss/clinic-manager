import { useEffect, useRef, type RefObject } from 'react';

import { focusIsLost } from '@/features/appointments/lib/focusAppointmentBlock';

/** How long after a close a list change still repeats the focus return. */
const REFRESH_WAIT_MS = 10_000;

/** Focus the opener if it is still on the page, otherwise the fallback; only when focus is lost. */
function returnFocus(opener: HTMLElement | null, fallback: RefObject<HTMLElement | null>): void {
  if (!focusIsLost()) return;
  (opener?.isConnected ? opener : fallback.current)?.focus();
}

/**
 * Gives focus back after a dialog closes, for browsers where the shared `Dialog` has no opener
 * to return to (Safari does not focus clicked buttons) and for an opener that left the page.
 * `listKey` changes when the list changes shape (a save's refetch can remove the opener, or
 * fail); the first change within 10 seconds after a close repeats the return. Opening a dialog cancels it.
 * Returns the function that remembers the clicked button (call it before opening) and the
 * function that ends the watch (call it when the user changes the filter).
 */
export function useDialogFocusReturn(
  isOpen: boolean,
  listKey: string,
  fallback: RefObject<HTMLElement | null>,
): { rememberOpener: (opener: HTMLElement) => void; endWatch: () => void } {
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const watchUntilRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      watchUntilRef.current = 0;
      return;
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    watchUntilRef.current = performance.now() + REFRESH_WAIT_MS;
    returnFocus(openerRef.current, fallback);
  }, [isOpen, fallback]);

  useEffect(() => {
    if (performance.now() >= watchUntilRef.current) return;
    watchUntilRef.current = 0;
    returnFocus(openerRef.current, fallback);
  }, [listKey, fallback]);

  return {
    rememberOpener: (opener) => {
      openerRef.current = opener;
    },
    endWatch: () => {
      watchUntilRef.current = 0;
    },
  };
}
