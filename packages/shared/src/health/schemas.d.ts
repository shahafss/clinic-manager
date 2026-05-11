import { z } from 'zod';
export declare const HealthResponse: z.ZodObject<
  {
    status: z.ZodLiteral<'ok'>;
    service: z.ZodString;
    timestamp: z.ZodString;
  },
  'strip',
  z.ZodTypeAny,
  {
    status: 'ok';
    service: string;
    timestamp: string;
  },
  {
    status: 'ok';
    service: string;
    timestamp: string;
  }
>;
export type HealthResponse = z.infer<typeof HealthResponse>;
//# sourceMappingURL=schemas.d.ts.map
