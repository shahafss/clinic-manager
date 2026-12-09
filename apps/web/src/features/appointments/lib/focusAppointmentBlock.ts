const FOCUSABLE = 'a[href], button, [tabindex]:not([tabindex="-1"])';

/**
 * Moves focus to the calendar block or list row of an appointment: the closest focusable
 * element around the node carrying `data-appointment-id` (FullCalendar's event element for
 * blocks and chips). Returns whether something took focus.
 */
export function focusAppointmentBlock(appointmentId: string): boolean {
  const node = document.querySelector(`[data-appointment-id="${CSS.escape(appointmentId)}"]`);
  const target = node?.closest(FOCUSABLE);
  if (!(target instanceof HTMLElement)) return false;
  target.focus();
  return target === document.activeElement;
}

/** Focuses the "new appointment" control (toolbar button, or the FAB on phones). */
export function focusCreateAppointment(): boolean {
  const target = document.querySelector('[data-cy="open-create-appointment"]');
  if (!(target instanceof HTMLElement)) return false;
  target.focus();
  return target === document.activeElement;
}

/** True when focus is on nothing useful: the page body, or an element that left the page. */
export function focusIsLost(): boolean {
  const active = document.activeElement;
  return !active || active === document.body || !active.isConnected;
}
