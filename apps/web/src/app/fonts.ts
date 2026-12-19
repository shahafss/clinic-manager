import { Rubik } from 'next/font/google';

// next/font/google definition, applied as a CSS-variable class on <body> in the
// locale layout. next/font requires each loader call to be a module-level constant.

// Plum & Crimson typeface. Exposed as Tailwind `font-pc` and applied by `.pc-ui`; loaded
// at the locale layout because the site header renders on every route.
export const rubik = Rubik({
  subsets: ['hebrew', 'latin'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-rubik',
  adjustFontFallback: true,
});
