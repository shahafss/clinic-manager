/*
 * FadeInOnScroll — reusable scroll-reveal primitive (Phase 7.5, T223).
 *
 * IntersectionObserver + CSS transitions, no animation library. The
 * BCR-loose-visibility fast path covers above-the-fold elements (they
 * become visible on the next animation frame, no flash); the observer
 * handles below-the-fold reveals; the 2.4 s setTimeout safety net is a
 * defense against transformed scroll containers where IO mis-reports
 * (carried over from the prototype's robustness pass).
 *
 * The `delayMs` prop is the SINGLE allowed inline-style location in the
 * M7.5 diff — it sets `transition-delay` dynamically per consumer and
 * cannot move into the CSS module.
 */
'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import clsx from 'clsx';

type AllowedTag = 'div' | 'section' | 'article' | 'span';

export interface FadeInOnScrollProps {
  readonly children: ReactNode;
  readonly delayMs?: number | undefined;
  readonly as?: AllowedTag | undefined;
  readonly className?: string | undefined;
}

export function FadeInOnScroll({
  children,
  delayMs = 0,
  as: Tag = 'div',
  className,
}: FadeInOnScrollProps): JSX.Element {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    // Fast path — if already loosely on-screen at mount, reveal on the
    // next animation frame so above-the-fold content does not flash.
    const isLooselyVisible = (): boolean => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      return rect.top < vh * 1.15 && rect.bottom > -vh * 0.15;
    };

    if (isLooselyVisible()) {
      const raf = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    observer.observe(el);

    // Safety net for transformed scroll containers where IO mis-reports.
    const timer = window.setTimeout(() => {
      setInView(true);
      observer.disconnect();
    }, 2400);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const composedClass = clsx(
    'transition-[opacity,transform] duration-base ease-in-out will-change-[opacity,transform] motion-reduce:transition-none',
    inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2',
    className,
  );

  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      className={composedClass}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
