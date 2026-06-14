// Fail loud at build/start time if the API proxy target is missing in production.
// A missing API_PROXY_TARGET would silently fall back to localhost and 502 every
// API call in production — this makes the misconfiguration immediately visible.
if (process.env.VERCEL_ENV === 'production' && !process.env.API_PROXY_TARGET) {
  throw new Error(
    'Missing required env var: API_PROXY_TARGET must be set to the Railway API URL in production.',
  );
}

import { withSentryConfig } from '@sentry/nextjs';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // packages/ui ships TS + CSS Module source. Next compiles it as if it were
  // local app code. CSS-in-JS libraries remain explicitly absent (plan §5.3).
  transpilePackages: [
    '@clinic/ui',
    '@clinic/shared',
    '@clinic/utils',
    '@fullcalendar/core',
    '@fullcalendar/react',
    '@fullcalendar/timegrid',
    '@fullcalendar/interaction',
  ],
  experimental: {
    typedRoutes: true,
  },
  async headers() {
    const securityHeaders = [
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'X-Frame-Options', value: 'DENY' },
    ];

    // CSP in Report-Only mode (research.md R8): collect violations for one week,
    // then flip key to Content-Security-Policy in 009-D after reports are clean.
    //
    // PRODUCTION ONLY. The Next.js dev hot-reloader uses `eval`, which trips the
    // policy and floods the local console/network tab with `POST /api/csp-report
    // 404` errors (no report collector exists in dev). Never attach the header
    // in development so local dev stays completely silent.
    if (process.env.NODE_ENV === 'production') {
      securityHeaders.push({
        key: 'Content-Security-Policy-Report-Only',
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline'",
          "style-src 'self' 'unsafe-inline'",
          "font-src 'self'",
          "img-src 'self' data: blob:",
          "connect-src 'self' https://*.sentry.io",
          "report-uri /api/csp-report",
        ].join('; '),
      });
    }

    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },

  // Same-origin API proxy: the browser only ever talks to the web origin, so
  // auth cookies stay first-party (see docs/adr/0001). API_PROXY_TARGET is a
  // server-side env var (the Railway URL in prod), never exposed to the client.
  async rewrites() {
    const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:4000';
    return [
      {
        source: '/api/:path*',
        destination: `${apiTarget}/:path*`,
      },
    ];
  },
};

export default withSentryConfig(withNextIntl(nextConfig), {
  // Suppress Sentry build-time output unless there is an actual upload.
  silent: true,
  // Upload source maps so Sentry can de-minify stack traces.
  hideSourceMaps: false,
  // Disable the Sentry tunnel route to keep the API proxy simple.
  tunnelRoute: undefined,
  // Only upload source maps in production (Vercel CI has SENTRY_AUTH_TOKEN).
  disableClientWebpackPlugin: !process.env.SENTRY_AUTH_TOKEN,
  disableServerWebpackPlugin: !process.env.SENTRY_AUTH_TOKEN,
});
