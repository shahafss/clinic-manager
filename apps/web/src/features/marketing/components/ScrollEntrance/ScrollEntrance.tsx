'use client';

import { useEffect } from 'react';

import { isAtPageEnd } from '@clinic/utils/marketing';

const ENTERED_CLASS = 'pc-in';
const SCRIPT_ACTIVE_CLASS = 'pc-sr';
const END_TOLERANCE_PX = 4;

function enter(section: Element): void {
  section.classList.add(ENTERED_CLASS);
  section
    .querySelectorAll('[data-entrance-stagger] > *')
    .forEach((child) => child.classList.add(ENTERED_CLASS));
}

/**
 * Scroll entrance for the homepage sections (research R7). Renders nothing: the hidden
 * "before" state exists only while `html.pc-sr` is set, so the page stays fully visible
 * without JavaScript and for visitors who ask for reduced motion.
 */
export function ScrollEntrance(): null {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') return undefined;

    const root = document.documentElement;
    const pending = new Set<Element>();

    document.querySelectorAll('[data-entrance]').forEach((section) => {
      // Entirely above the viewport (anchor jump or reload mid-page): no animation.
      if (section.getBoundingClientRect().bottom <= 0) {
        enter(section);
      } else {
        pending.add(section);
      }
    });

    root.classList.add(SCRIPT_ACTIVE_CLASS);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          enter(entry.target);
          pending.delete(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    pending.forEach((section) => observer.observe(section));

    // Safety net: a section that never reaches the observed zone still shows at the page end.
    const onScroll = (): void => {
      if (!isAtPageEnd(window.scrollY, window.innerHeight, root.scrollHeight, END_TOLERANCE_PX)) {
        return;
      }
      pending.forEach((section) => {
        enter(section);
        observer.unobserve(section);
      });
      pending.clear();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      root.classList.remove(SCRIPT_ACTIVE_CLASS);
    };
  }, []);

  return null;
}
