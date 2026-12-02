import { z } from 'zod';

/** Owner-supplied legal text kept in `legal/{locale}/{page}.json` (FR-010a). */
export const LegalDocumentSchema = z.object({
  title: z.string().min(1),
  updated: z.string().min(1),
  sections: z.array(z.object({ heading: z.string().min(1), body: z.array(z.string().min(1)) })),
});

export type LegalDocument = z.infer<typeof LegalDocumentSchema>;
