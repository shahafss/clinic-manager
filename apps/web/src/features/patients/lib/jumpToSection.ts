import { patientSectionDomId, type PatientSectionId } from './patientSections';

/**
 * Scrolls a record section to the top (smooth unless the user prefers reduced motion), then
 * moves focus to its title without a second scroll. Does nothing for a section that is not
 * on the page.
 */
export function jumpToSection(id: PatientSectionId): void {
  const section = document.getElementById(patientSectionDomId(id));
  if (!section) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  section.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  section.querySelector('h2')?.focus({ preventScroll: true });
}
