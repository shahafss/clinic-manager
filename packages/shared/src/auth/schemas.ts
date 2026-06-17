import { z } from 'zod';

// Used for the signup form + signup endpoint — reused by web and api per §5.2.
export const SignupRequest = z.object({
  clinicName: z.string().trim().min(2, 'Clinic name is required').max(120),
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().email('Invalid email').max(254).toLowerCase(),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .max(128, 'Password too long'),
  timezone: z.string().default('Asia/Jerusalem'),
  locale: z.string().default('he-IL'),
});
export type SignupRequest = z.infer<typeof SignupRequest>;

export const LoginRequest = z.object({
  email: z.string().email().max(254).toLowerCase(),
  password: z.string().min(1).max(128),
});
export type LoginRequest = z.infer<typeof LoginRequest>;

export const ForgotPasswordRequest = z.object({
  email: z.string().email('Invalid email').max(254).toLowerCase(),
});
export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequest>;

export const ResetPasswordRequest = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .max(128, 'Password too long'),
});
export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequest>;

export const AuthSuccess = z.object({
  accessToken: z.string(),
  expiresInSeconds: z.number().int().positive(),
  user: z.object({
    id: z.string(),
    email: z.string().email(),
    fullName: z.string(),
    role: z.enum(['PRACTITIONER', 'SYSTEM_ADMIN']),
    clinicId: z.string(),
  }),
});
export type AuthSuccess = z.infer<typeof AuthSuccess>;
