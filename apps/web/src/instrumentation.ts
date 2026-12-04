import * as Sentry from '@sentry/nextjs';

/**
 * Next.js calls `register()` once per server runtime at startup. Since @sentry/nextjs v8 this
 * is the only way the server and edge Sentry configs get loaded.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
}

// Reports errors thrown in server components, route handlers and the proxy.
export const onRequestError = Sentry.captureRequestError;
