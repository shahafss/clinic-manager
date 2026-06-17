import { z } from 'zod';

/**
 * Object-storage (S3-compatible) environment schema — MinIO in dev, R2 in prod.
 * Defaults target the local MinIO service in `docker-compose.yml` so the API
 * and the E2E suite boot without an explicit `.env`.
 */
const storageEnvSchema = z.object({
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
});

export type StorageEnv = z.infer<typeof storageEnvSchema>;

/**
 * Core application environment schema. Covers auth, database, and infra vars
 * that must be valid at boot time — a missing or malformed value aborts startup
 * with a descriptive error list rather than crashing silently on first use.
 *
 * Storage vars inherit their own sub-schema below.
 */
const coreEnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(2592000),
  JWT_REFRESH_GRACE_SECONDS: z.coerce.number().int().nonnegative().default(15),
  FRONTEND_URL: z.string().url().optional(),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  // Google OAuth (optional — feature is dark until configured)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CALLBACK_URL: z.string().url().optional(),
  // Web app origin — used to build password-reset links in emails
  WEB_APP_URL: z.string().url().default('http://localhost:3000'),
  // Resend email (optional — dev falls back to console logging)
  RESEND_API_KEY: z.string().optional(),
  MAIL_FROM: z.string().default('ClinicManager <no-reply@clinic.example>'),
  PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().positive().default(60),
});

const fullEnvSchema = coreEnvSchema.merge(storageEnvSchema).passthrough();

/**
 * `ConfigModule.forRoot({ validate })` hook. Validates all known environment
 * variables and fills defaults; throws — and aborts boot — on any invalid value.
 */
export function validateEnv(raw: Record<string, unknown>): Record<string, unknown> {
  const parsed = fullEnvSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  return parsed.data;
}
