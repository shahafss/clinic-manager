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
        // Plum & Crimson (constitution v1.4.0) — tokens in design-system/plum-crimson.css.
        pc: {
          plum: 'var(--pc-plum)',
          body: 'var(--pc-body)',
          crimson: 'var(--pc-crimson)',
          'crimson-hover': 'var(--pc-crimson-hover)',
          teal: 'var(--pc-teal)',
          'teal-ink': 'var(--pc-teal-ink)',
          'teal-soft': 'var(--pc-teal-soft)',
          ice: 'var(--pc-ice)',
          lavender: 'var(--pc-lavender)',
          mint: 'var(--pc-mint)',
          yellow: 'var(--pc-yellow)',
          pink: 'var(--pc-pink)',
          hair: 'var(--pc-hair)',
          quiet: 'var(--pc-quiet)',
          'footer-text': 'var(--pc-footer-text)',
          'footer-muted': 'var(--pc-footer-muted)',
          'tint-1-bg': 'var(--pc-tint-1-bg)',
          'tint-1-fg': 'var(--pc-tint-1-fg)',
          'tint-2-bg': 'var(--pc-tint-2-bg)',
          'tint-2-fg': 'var(--pc-tint-2-fg)',
          'tint-3-bg': 'var(--pc-tint-3-bg)',
          'tint-3-fg': 'var(--pc-tint-3-fg)',
          'tint-4-bg': 'var(--pc-tint-4-bg)',
          'tint-4-fg': 'var(--pc-tint-4-fg)',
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
        pc: ['var(--font-rubik)', 'system-ui', 'sans-serif'],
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
        'pc-card': 'var(--pc-shadow-card)',
        'pc-surface': 'var(--pc-shadow-surface)',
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
        // Skeleton shimmer (loading states) — animates background-position
        'cm-shimmer': {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        // Mobile nav drawer — slides in from the logical end (RTL-safe translateX)
        'cm-drawer-in': {
          from: { opacity: '0', transform: 'translateX(8%)' },
          to: { opacity: '1', transform: 'none' },
        },
        // Spinner — 0.75 s rotation for RouteLoadingSpinner
        'cm-spin': {
          to: { transform: 'rotate(360deg)' },
        },
        // Hero composition — pulsing dot (scale + opacity)
        'cm-pulse-dot': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.5)', opacity: '0.5' },
        },
        // Hero composition — slow continuous rotation (seal ornament)
        'cm-spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'tt-pop': {
          from: { opacity: '0', transform: 'translateY(10px) scale(0.985)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'cm-rise': 'cm-rise var(--dur-entrance) var(--ease-out-expo) both',
        'cm-fade': 'cm-fade .8s ease both',
        'cm-pulse': 'cm-pulse 2s ease-in-out infinite',
        'cm-shimmer': 'cm-shimmer 1.6s linear infinite',
        'cm-drawer-in': 'cm-drawer-in 240ms cubic-bezier(0.2,0.8,0.2,1) both',
        'cm-spin': 'cm-spin 0.75s linear infinite',
        'cm-pulse-dot': 'cm-pulse-dot 1.8s ease-in-out infinite',
        'cm-spin-slow': 'cm-spin-slow 24s linear infinite',
        'tt-pop': 'tt-pop var(--dur-slow) var(--ease-out-expo) both',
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
