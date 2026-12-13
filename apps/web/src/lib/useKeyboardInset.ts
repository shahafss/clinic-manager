'use client';

import { useEffect } from 'react';

import { keyboardInset } from '@clinic/utils/viewport';

const INSET_VARIABLE = '--pc-keyboard-inset';

/**
 * While mounted, publishes the height the on-screen keyboard covers as
 * `--pc-keyboard-inset` on the document, so a sticky footer can sit above it
 * where the browser does not resize the layout (iOS Safari). Browsers that
 * resize the layout report 0.
 */
export function useKeyboardInset(): void {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return undefined;
    const root = document.documentElement;

    const update = (): void => {
      const inset = keyboardInset(window.innerHeight, viewport.height, viewport.offsetTop);
      root.style.setProperty(INSET_VARIABLE, `${inset}px`);
    };

    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      root.style.removeProperty(INSET_VARIABLE);
    };
  }, []);
}
