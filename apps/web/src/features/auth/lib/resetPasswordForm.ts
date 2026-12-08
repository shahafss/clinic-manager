import { z } from 'zod';

import { auth } from '@clinic/shared';

// Extend the shared schema with a client-side confirmPassword match rule.
export const ResetPasswordForm = auth.ResetPasswordRequest.and(
  z.object({ confirmPassword: z.string().min(1) }),
).superRefine((data, ctx) => {
  if (data.password !== data.confirmPassword) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['confirmPassword'],
      message: 'Passwords do not match',
    });
  }
});

export type FormValues = z.infer<typeof ResetPasswordForm>;
