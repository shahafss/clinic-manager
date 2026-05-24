import { z } from 'zod';

/**
 * Object-storage (S3-compatible) environment schema — MinIO in dev, R2 in prod.
 * Defaults target the local MinIO service in `docker-compose.yml` so the API
 * and the E2E suite boot without an explicit `.env`.
 */
const storageEnvSchema = z
  .object({
    STORAGE_ENDPOINT: z.string().url().default('http://localhost:9000'),
    /**
     * Browser-reachable endpoint used to construct presigned URLs. When the
     * API runs in Docker against a sibling MinIO service, STORAGE_ENDPOINT
     * is the internal hostname (e.g. `http://minio:9000`) but the browser
     * can't resolve that — set STORAGE_PUBLIC_ENDPOINT to the host-mapped
     * URL (e.g. `http://localhost:9000`). Defaults to STORAGE_ENDPOINT when
     * the two are the same.
     */
    STORAGE_PUBLIC_ENDPOINT: z.string().url().optional(),
    STORAGE_REGION: z.string().min(1).default('us-east-1'),
    STORAGE_BUCKET: z.string().min(1).default('clinic-attachments'),
    STORAGE_ACCESS_KEY: z.string().min(1).default('minioadmin'),
    STORAGE_SECRET_KEY: z.string().min(1).default('minioadmin'),
  })
  .passthrough();

export type StorageEnv = z.infer<typeof storageEnvSchema>;

/**
 * `ConfigModule.forRoot({ validate })` hook. Validates the object-storage
 * variables (filling MinIO defaults) and passes every other variable through
 * untouched. Throws — and therefore aborts boot — on an invalid value.
 */
export function validateEnv(raw: Record<string, unknown>): Record<string, unknown> {
  const parsed = storageEnvSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid object-storage configuration:\n${issues}`);
  }
  return parsed.data;
}
