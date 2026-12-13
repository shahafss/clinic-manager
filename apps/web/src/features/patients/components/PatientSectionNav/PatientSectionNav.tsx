'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, type JSX, type MouseEvent } from 'react';

import clsx from 'clsx';

import { Badge } from '@/components/ui/Badge/Badge';

import {
  PATIENT_SECTIONS,
  patientSectionDomId,
  type PatientSectionId,
} from '../../lib/patientSections';

interface PatientSectionNavProps {
  readonly current: PatientSectionId;
  /** A missing count shows no badge (still loading). */
  readonly counts: Partial<Record<PatientSectionId, number | undefined>>;
  readonly onJump: (id: PatientSectionId) => void;
}

/** The row's own side padding: the current chip keeps this much clear of the row edge. */
const CHIP_EDGE_MARGIN = 16;

const LINK_CLASSES =
  'flex min-h-[38px] items-center gap-[8px] rounded-[8px] px-[12px] py-[6px] text-[14.5px] leading-[1.25] font-medium no-underline transition-colors duration-150 ease-pc motion-reduce:transition-none max-[640px]:h-[36px] max-[640px]:min-h-0 max-[640px]:py-0 max-[640px]:shrink-0 max-[640px]:whitespace-nowrap max-[640px]:bg-pc-fill max-[640px]:text-[14px]';

export function PatientSectionNav({
  current,
  counts,
  onJump,
}: PatientSectionNavProps): JSX.Element {
  const t = useTranslations('patients');
  const tSoon = useTranslations('comingSoon');
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Partial<Record<PatientSectionId, HTMLAnchorElement | null>>>({});

  // On the phone row, keep the current chip in view by scrolling the row only (never the page).
  useEffect(() => {
    const row = navRef.current;
    const chip = linkRefs.current[current];
    if (!row || !chip || !window.matchMedia('(max-width: 640px)').matches) return;
    const rowBox = row.getBoundingClientRect();
    const chipBox = chip.getBoundingClientRect();
    const overStart = Math.min(chipBox.left - rowBox.left - CHIP_EDGE_MARGIN, 0);
    const overEnd = Math.max(chipBox.right - rowBox.right + CHIP_EDGE_MARGIN, 0);
    // Works in both directions: a chip cut off on the left needs a negative scroll, on the right a positive one.
    row.scrollBy({ left: overStart + overEnd });
  }, [current]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, id: PatientSectionId): void => {
    event.preventDefault();
    onJump(id);
  };

  return (
    <nav
      ref={navRef}
      data-cy="patient-section-nav"
      aria-label={t('record.nav.label')}
      className="sticky top-[calc(var(--pc-header-h)+20px)] self-start max-[640px]:top-[var(--pc-header-h)] max-[640px]:z-30 max-[640px]:self-auto max-[640px]:overflow-x-auto max-[640px]:pt-[4px] max-[640px]:border-0 max-[640px]:border-b max-[640px]:border-solid max-[640px]:border-pc-hair max-[640px]:bg-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <ul className="m-0 flex list-none flex-col gap-[2px] p-0 max-[640px]:flex-row max-[640px]:w-max max-[640px]:min-w-full max-[640px]:gap-[6px] max-[640px]:px-[16px] max-[640px]:pb-[12px]">
        {PATIENT_SECTIONS.map((section) => {
          const isCurrent = section.id === current;
          const count = counts[section.id];
          return (
            <li key={section.id} className="max-[640px]:shrink-0">
              <a
                ref={(element) => {
                  linkRefs.current[section.id] = element;
                }}
                href={`#${patientSectionDomId(section.id)}`}
                data-cy="patient-section-link"
                data-section={section.id}
                aria-current={isCurrent ? 'location' : undefined}
                onClick={(event) => handleClick(event, section.id)}
                className={clsx(
                  LINK_CLASSES,
                  isCurrent
                    ? 'bg-pc-teal-soft font-semibold text-pc-teal-ink max-[640px]:bg-pc-teal-soft'
                    : clsx(
                        'hover:bg-pc-fill active:bg-pc-fill-2',
                        section.soon ? 'text-pc-quiet' : 'text-pc-nav',
                      ),
                )}
              >
                {t(section.navKey)}
                {section.soon ? (
                  <Badge tone="soon" size="sm" className="ms-auto shrink-0 max-[640px]:ms-0">
                    {tSoon('badge')}
                  </Badge>
                ) : count === undefined ? null : (
                  <Badge tone="neutral" size="sm" className="ms-auto shrink-0 max-[640px]:ms-0">
                    {count}
                  </Badge>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
