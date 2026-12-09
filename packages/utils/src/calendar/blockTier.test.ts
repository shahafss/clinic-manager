import { appointmentBlockTier } from './blockTier';

import type { AppointmentBlockTier } from './blockTier';

describe('appointmentBlockTier', () => {
  it.each<[number, AppointmentBlockTier]>([
    [0, 'short'],
    [5, 'short'],
    [29, 'short'],
    [30, 'compact'],
    [44, 'compact'],
    [45, 'full'],
    [240, 'full'],
  ])('a %i minute appointment is %s', (minutes, tier) => {
    expect(appointmentBlockTier(minutes)).toBe(tier);
  });
});
