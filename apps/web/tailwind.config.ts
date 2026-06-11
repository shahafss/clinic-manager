import type { Config } from 'tailwindcss';

/**
 * Tailwind theme for the Heartwood Holistic design system.
 *
 * Every token below resolves to a CSS custom property declared in
 * `src/styles/design-system/*.css` (the single source of truth), so utilities
 * stay in sync with the design tokens and there is no duplicated literal palette.
 *
 * Preflight (Tailwind's global reset) is DISABLED: existing CSS-Modules pages
 * rely on the project's own reset in `globals.css`, and enabling Preflight would
 * restyle every existing page. See specs/006-tailwind-setup/research.md.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        canvas: 'var(--canvas)',
        surface: {
          DEFAULT: 'var(--surface)',
          2: 'var(--surface-2)',
          3: 'var(--surface-3)',
        },
        ink: {
          DEFAULT: 'var(--ink)',
          2: 'var(--ink-2)',
          3: 'var(--ink-3)',
        },
        line: {
          DEFAULT: 'var(--line)',
          2: 'var(--line-2)',
        },
        terra: {
          DEFAULT: 'var(--terra)',
          700: 'var(--terra-700)',
          soft: 'var(--terra-soft)',
        },
        sage: {
          DEFAULT: 'var(--sage)',
          soft: 'var(--sage-soft)',
        },
        sand: {
          DEFAULT: 'var(--sand)',
          soft: 'var(--sand-soft)',
        },
        clay: 'var(--clay)',
        gold: {
          DEFAULT: 'var(--gold)',
          soft: 'var(--gold-soft)',
        },
        mist: {
          DEFAULT: 'var(--mist)',
          soft: 'var(--mist-soft)',
        },
        status: {
          ok: 'var(--status-ok)',
          warn: 'var(--status-warn)',
          alert: 'var(--status-alert)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-ui)'],
        ui: ['var(--font-ui)'],
        mono: ['var(--font-mono)'],
      },
      fontSize: {
        '2xs': 'var(--text-2xs)',
        xs: 'var(--text-xs)',
        sm: 'var(--text-sm)',
        base: 'var(--text-base)',
        md: 'var(--text-md)',
        lg: 'var(--text-lg)',
        xl: 'var(--text-xl)',
        '2xl': 'var(--text-2xl)',
        '3xl': 'var(--text-3xl)',
        hero: 'var(--text-hero)',
      },
      lineHeight: {
        tight: 'var(--leading-tight)',
        snug: 'var(--leading-snug)',
        normal: 'var(--leading-normal)',
        loose: 'var(--leading-loose)',
      },
      letterSpacing: {
        tight: 'var(--tracking-tight)',
        tighter: 'var(--tracking-tighter)',
        normal: 'var(--tracking-normal)',
        wide: 'var(--tracking-wide)',
        widest: 'var(--tracking-widest)',
      },
      fontWeight: {
        normal: 'var(--weight-normal)',
        medium: 'var(--weight-medium)',
        semibold: 'var(--weight-semibold)',
        bold: 'var(--weight-bold)',
        extrabold: 'var(--weight-extrabold)',
      },
      spacing: {
        1: 'var(--space-1)',
        2: 'var(--space-2)',
        3: 'var(--space-3)',
        4: 'var(--space-4)',
        5: 'var(--space-5)',
        6: 'var(--space-6)',
        7: 'var(--space-7)',
        8: 'var(--space-8)',
        9: 'var(--space-9)',
        10: 'var(--space-10)',
        12: 'var(--space-12)',
        14: 'var(--space-14)',
        16: 'var(--space-16)',
      },
      borderRadius: {
        sm: 'var(--r-sm)',
        md: 'var(--r-md)',
        lg: 'var(--r-lg)',
        xl: 'var(--r-xl)',
        pill: 'var(--r-pill)',
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        focus: 'var(--shadow-focus)',
      },
      zIndex: {
        base: 'var(--z-base)',
        raised: 'var(--z-raised)',
        overlay: 'var(--z-overlay)',
        modal: 'var(--z-modal)',
        toast: 'var(--z-toast)',
      },
      keyframes: {
        'cm-rise': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'cm-fade': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'cm-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '.45' },
        },
      },
      animation: {
        'cm-rise': 'cm-rise var(--dur-entrance) var(--ease-out-expo) both',
        'cm-fade': 'cm-fade .8s ease both',
        'cm-pulse': 'cm-pulse 2s ease-in-out infinite',
      },
      transitionTimingFunction: {
        'out-expo': 'var(--ease-out-expo)',
        'out-cubic': 'var(--ease-out-cubic)',
        spring: 'var(--ease-spring)',
      },
      transitionDuration: {
        fast: 'var(--dur-fast)',
        base: 'var(--dur-base)',
        slow: 'var(--dur-slow)',
        entrance: 'var(--dur-entrance)',
        long: 'var(--dur-long)',
      },
    },
  },
  plugins: [],
};

export default config;
