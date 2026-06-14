import { z } from 'zod';

export const apiErrorSchema = z.object({
  statusCode: z.number(),
  error: z.string(),
  message: z.string().or(z.array(z.string())),
  requestId: z.string().optional(),
});

export type ApiErrorDto = z.infer<typeof apiErrorSchema>;
