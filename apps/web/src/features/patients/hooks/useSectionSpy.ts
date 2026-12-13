'use client';

import { currentSectionId } from '@clinic/utils/patient';
import { useCallback, useEffect, useRef, useState } from 'react';

import { jumpToSection } from '../lib/jumpToSection';
import { patientSectionDomId, type PatientSectionId } from '../lib/patientSections';

const FALLBACK_HEADER_HEIGHT = 78;
const READING_GAP = 24;
/** The phone tab row: 4px top padding + 36px chips + 12px bottom padding + 1px edge. */
const PHONE_TAB_ROW_HEIGHT = 53;
const PHONE_QUERY = '(max-width: 640px)';
const BOTTOM_TOLERANCE = 2;
/** Fallback for a jump's own scroll to count as finished where `scrollend` is missing or silent. */
const JUMP_SETTLE_MS = 250;

interface SectionSpy {
  readonly current: PatientSectionId;
  /** Scrolls to the section and keeps it current until the user scrolls themselves. */
  readonly jumpTo: (id: PatientSectionId) => void;
}

function readHeaderHeight(): number {
  const value = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--pc-header-h'),
  );
  return Number.isFinite(value) ? value : FALLBACK_HEADER_HEIGHT;
}

/**
 * The section the reader is in (research R7). Passive scroll and resize listeners,
 * throttled with requestAnimationFrame; the decision itself is `currentSectionId`. After a jump
 * the jumped-to section is pinned as current (a section near the page end cannot reach the top),
 * until the first scroll after the jump's own scroll has finished (`scrollend`, or a short quiet
 * period as a fallback): typing never scrolls, so it never clears the pin.
 */
export function useSectionSpy(ids: readonly PatientSectionId[], enabled: boolean): SectionSpy {
  const [current, setCurrent] = useState<PatientSectionId>(ids[0] ?? 'summary');
  const pinned = useRef<PatientSectionId | null>(null);

  // True once the jump's own scroll is over; the next scroll is then the user's.
  const settled = useRef(true);
  const settleTimer = useRef(0);
  // True once a scroll event has arrived during the jump.
  const jumpScrolled = useRef(false);

  const armSettle = useCallback((): void => {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      // With `scrollend`, a scroll that has started is settled by `scrollend` alone (a slow main
      // thread can delay the next event past the timer).
      if ('onscrollend' in window && jumpScrolled.current) return;
      settled.current = true;
    }, JUMP_SETTLE_MS);
  }, []);

  const jumpTo = useCallback(
    (id: PatientSectionId): void => {
      pinned.current = id;
      settled.current = false;
      jumpScrolled.current = false;
      armSettle();
      setCurrent(id);
      jumpToSection(id);
    },
    [armSettle],
  );

  useEffect(() => {
    if (!enabled) return undefined;
    const frame = { id: 0 };

    const update = (): void => {
      frame.id = 0;
      if (pinned.current) {
        setCurrent(pinned.current);
        return;
      }
      const offset =
        readHeaderHeight() +
        READING_GAP +
        (window.matchMedia(PHONE_QUERY).matches ? PHONE_TAB_ROW_HEIGHT : 0);
      const positions = ids.flatMap((id) => {
        const element = document.getElementById(patientSectionDomId(id));
        return element ? [{ id, top: element.getBoundingClientRect().top }] : [];
      });
      const atBottom =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - BOTTOM_TOLERANCE;
      const currentId = currentSectionId(positions, offset, atBottom);
      const next = ids.find((id) => id === currentId);
      if (next) setCurrent(next);
    };

    const schedule = (): void => {
      if (frame.id === 0) frame.id = window.requestAnimationFrame(update);
    };

    const handleScroll = (): void => {
      if (pinned.current && settled.current) pinned.current = null;
      // The jump's own scroll is still running: keep waiting for it to go quiet.
      else if (pinned.current) {
        jumpScrolled.current = true;
        armSettle();
      }
      schedule();
    };
    const handleScrollEnd = (): void => {
      window.clearTimeout(settleTimer.current);
      settled.current = true;
    };

    update();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('scrollend', handleScrollEnd, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scrollend', handleScrollEnd);
      window.removeEventListener('resize', schedule);
      window.clearTimeout(settleTimer.current);
      pinned.current = null;
      settled.current = true;
      if (frame.id !== 0) window.cancelAnimationFrame(frame.id);
    };
  }, [ids, enabled, armSettle]);

  return { current, jumpTo };
}
