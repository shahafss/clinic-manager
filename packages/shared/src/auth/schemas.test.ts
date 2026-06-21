import {
  ForgotPasswordRequest,
  LoginRequest,
  ResetPasswordRequest,
  SignupRequest,
} from './schemas';

describe('SignupRequest', () => {
  it('accepts a valid payload', () => {
    const result = SignupRequest.safeParse({
      clinicName: 'Tel Aviv Clinic',
      fullName: 'Dr. Roni Cohen',
      email: 'roni@clinic.example',
      password: 'a-strong-password',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('roni@clinic.example');
      expect(result.data.timezone).toBe('Asia/Jerusalem');
      expect(result.data.locale).toBe('he-IL');
    }
  });

  it('lowercases the email', () => {
    const result = SignupRequest.safeParse({
      clinicName: 'Clinic A',
      fullName: 'Dr X',
      email: 'MIXED@case.example',
      password: 'a-strong-password',
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe('mixed@case.example');
  });

  it('rejects a too-short password', () => {
    const result = SignupRequest.safeParse({
      clinicName: 'Clinic A',
      fullName: 'Dr X',
      email: 'a@b.example',
      password: 'short',
    });
    expect(result.success).toBe(false);
  });

  it('rejects a malformed email', () => {
    const result = SignupRequest.safeParse({
      clinicName: 'Clinic A',
      fullName: 'Dr X',
      email: 'not-an-email',
      password: 'a-strong-password',
    });
    expect(result.success).toBe(false);
  });

  it('rejects too-short clinicName / fullName (boundary)', () => {
    expect(
      SignupRequest.safeParse({
        clinicName: 'X',
        fullName: 'Dr X',
        email: 'a@b.example',
        password: 'a-strong-password',
      }).success,
    ).toBe(false);
  });
});

describe('LoginRequest', () => {
  it('rejects an empty password', () => {
    expect(LoginRequest.safeParse({ email: 'a@b.example', password: '' }).success).toBe(false);
  });
});

describe('ForgotPasswordRequest', () => {
  it('accepts and lowercases a valid email', () => {
    const result = ForgotPasswordRequest.safeParse({ email: 'MIXED@Case.Example' });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe('mixed@case.example');
  });

  it('rejects a malformed email', () => {
    expect(ForgotPasswordRequest.safeParse({ email: 'not-an-email' }).success).toBe(false);
  });

  it('rejects a missing email', () => {
    expect(ForgotPasswordRequest.safeParse({}).success).toBe(false);
  });
});

describe('ResetPasswordRequest', () => {
  it('accepts a valid token + strong password', () => {
    const result = ResetPasswordRequest.safeParse({
      token: 'a'.repeat(64),
      password: 'a-strong-password',
    });
    expect(result.success).toBe(true);
  });

  it('rejects an empty token', () => {
    expect(
      ResetPasswordRequest.safeParse({ token: '', password: 'a-strong-password' }).success,
    ).toBe(false);
  });

  it('rejects a missing token', () => {
    expect(ResetPasswordRequest.safeParse({ password: 'a-strong-password' }).success).toBe(false);
  });

  it('rejects a too-short password (reuses the signup strength rule)', () => {
    expect(ResetPasswordRequest.safeParse({ token: 'tok', password: 'short' }).success).toBe(false);
  });
});
