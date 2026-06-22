import { z } from 'zod';

export const SignupRequest = z.object({
  organizationName: z.string().trim().min(2, 'Organization name is required').max(120),
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().email('Invalid email').max(254).toLowerCase(),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .max(128, 'Password too long'),
  timezone: z.string().default('UTC'),
  locale: z.string().default('en-US'),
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
    role: z.enum(['MEMBER', 'ADMIN']),
    organizationId: z.string(),
  }),
});
export type AuthSuccess = z.infer<typeof AuthSuccess>;
