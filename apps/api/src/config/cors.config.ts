import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

const DEV_ORIGIN = 'http://localhost:3000';

/**
 * Resolves the CORS allow-list from `FRONTEND_URL` (comma-separated, so a
 * production domain and preview URLs can coexist).
 *
 * In the proxy architecture (docs/adr/0001) the browser reaches this API
 * same-origin through the web app's Next.js rewrite, so CORS is NOT on the
 * normal request path — it only governs direct, cross-origin browser access.
 * `FRONTEND_URL` is therefore optional: unset means no cross-origin caller is
 * allowed (empty allow-list), which is the safe default for a proxy-only
 * deployment. The dev origin is allowed locally for convenience.
 */
function allowedOrigins(): string[] {
  const configured = process.env.FRONTEND_URL;
  if (configured) {
    return configured
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0);
  }
  return process.env.NODE_ENV === 'production' ? [] : [DEV_ORIGIN];
}

export function corsOptions(): CorsOptions {
  return {
    origin: allowedOrigins(),
    credentials: true,
  };
}
