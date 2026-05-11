import { APPOINTMENT_STATUSES, canTransition, transitionStatus } from './statusTransitions';

describe('canTransition', () => {
  it('forbids a self-transition', () => {
    for (const s of APPOINTMENT_STATUSES) {
      expect(canTransition(s, s)).toBe(false);
    }
  });

  it('allows the happy-path SCHEDULED → CONFIRMED → COMPLETED', () => {
    expect(canTransition('SCHEDULED', 'CONFIRMED')).toBe(true);
    expect(canTransition('CONFIRMED', 'COMPLETED')).toBe(true);
  });

  it('allows cancel/no-show from active states', () => {
    expect(canTransition('SCHEDULED', 'CANCELLED')).toBe(true);
    expect(canTransition('SCHEDULED', 'NO_SHOW')).toBe(true);
    expect(canTransition('CONFIRMED', 'CANCELLED')).toBe(true);
    expect(canTransition('CONFIRMED', 'NO_SHOW')).toBe(true);
  });

  it('forbids transitions out of terminal states', () => {
    for (const terminal of ['COMPLETED', 'CANCELLED', 'NO_SHOW'] as const) {
      for (const target of APPOINTMENT_STATUSES) {
        expect(canTransition(terminal, target)).toBe(false);
      }
    }
  });

  it('forbids skipping to COMPLETED via CANCELLED', () => {
    expect(canTransition('CANCELLED', 'COMPLETED')).toBe(false);
  });
});

describe('transitionStatus', () => {
  it('returns ok on a legal transition', () => {
    expect(transitionStatus('SCHEDULED', 'CONFIRMED')).toEqual({
      ok: true,
      status: 'CONFIRMED',
    });
  });

  it('returns a structured error on an illegal transition', () => {
    expect(transitionStatus('COMPLETED', 'SCHEDULED')).toEqual({
      ok: false,
      reason: 'ILLEGAL_TRANSITION',
      from: 'COMPLETED',
      to: 'SCHEDULED',
    });
  });
});
