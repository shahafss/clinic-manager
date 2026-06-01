import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

const DEV_ORIGIN = 'http://localhost:3000';

/**
 * Resolves the CORS allow-list from `FRONTEND_URL` (comma-separated, so a
 * production domain and Vercel preview URLs can coexist). Falls back to the
 * local dev origin when unset, and refuses to boot in production without an
 * explicit allow-list so cross-origin credentialed cookies are never exposed
 * to an arbitrary origin.
 */
function allowedOrigins(): string[] {
  const configured = process.env.FRONTEND_URL;
  if (configured) {
    return configured
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0);
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('FRONTEND_URL must be set in production to configure CORS.');
  }
  return [DEV_ORIGIN];
}

export function corsOptions(): CorsOptions {
  return {
    origin: allowedOrigins(),
    credentials: true,
  };
}
