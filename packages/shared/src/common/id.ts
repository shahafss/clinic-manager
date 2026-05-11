import { z } from 'zod';

// cuid (per Prisma default in schema.prisma — plan §4).
// Format: lowercase alphanumeric, 24–30 chars, starts with `c`.
export const CuidSchema = z.string().regex(/^c[a-z0-9]{20,30}$/, 'Invalid id');
export type Cuid = z.infer<typeof CuidSchema>;
