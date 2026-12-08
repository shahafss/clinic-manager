import { Bricolage_Grotesque, Hanken_Grotesk, Manrope, Rubik } from 'next/font/google';

// next/font/google definitions, applied as CSS-variable classes on <body> in the
// locale layout. next/font requires each loader call to be a module-level constant.

// Heartwood display sans (Manrope is the documented fallback for Geist). Hebrew glyphs
// fall back to the system stack: Manrope ships no Hebrew via Google Fonts.
export const displaySans = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-sans-display',
});

// Heartwood dashboard fonts. Variables are consumed by dashboard.css via
// var(--font-bricolage) and var(--font-hanken).
export const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-bricolage',
});

export const hanken = Hanken_Grotesk({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-hanken',
});

// Plum & Crimson typeface. Exposed as Tailwind `font-pc` and applied by `.pc-ui`; loaded
// at the locale layout because the site header renders on every route.
export const rubik = Rubik({
  subsets: ['hebrew', 'latin'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-rubik',
  adjustFontFallback: true,
});
