export type AppointmentBlockTier = 'short' | 'compact' | 'full';

/** Below 30 minutes is short, 30 to 44 compact, 45 and up full. */
export function appointmentBlockTier(durationMin: number): AppointmentBlockTier {
  if (durationMin < 30) return 'short';
  if (durationMin < 45) return 'compact';
  return 'full';
}
