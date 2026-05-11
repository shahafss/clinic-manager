import { z } from 'zod';
export declare const PaginationQuery: z.ZodObject<
  {
    page: z.ZodDefault<z.ZodNumber>;
    pageSize: z.ZodDefault<z.ZodNumber>;
  },
  'strip',
  z.ZodTypeAny,
  {
    page: number;
    pageSize: number;
  },
  {
    page?: number | undefined;
    pageSize?: number | undefined;
  }
>;
export type PaginationQuery = z.infer<typeof PaginationQuery>;
export declare const PaginatedResponse: <T extends z.ZodTypeAny>(
  item: T,
) => z.ZodObject<
  {
    items: z.ZodArray<T, 'many'>;
    page: z.ZodNumber;
    pageSize: z.ZodNumber;
    total: z.ZodNumber;
  },
  'strip',
  z.ZodTypeAny,
  {
    page: number;
    pageSize: number;
    items: T['_output'][];
    total: number;
  },
  {
    page: number;
    pageSize: number;
    items: T['_input'][];
    total: number;
  }
>;
//# sourceMappingURL=pagination.d.ts.map
