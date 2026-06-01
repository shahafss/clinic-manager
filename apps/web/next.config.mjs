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

export default withNextIntl(nextConfig);
