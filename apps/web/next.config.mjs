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
};

export default withNextIntl(nextConfig);
