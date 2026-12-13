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
          ground: 'var(--pc-ground)',
          fill: 'var(--pc-fill)',
          'fill-2': 'var(--pc-fill-2)',
          line: 'var(--pc-line)',
          field: 'var(--pc-field)',
          nav: 'var(--pc-nav)',
          overlay: 'var(--pc-overlay)',
          shimmer: 'var(--pc-shimmer)',
          ok: 'var(--pc-ok)',
          'ok-bg': 'var(--pc-ok-bg)',
          warn: 'var(--pc-warn)',
          'warn-bg': 'var(--pc-warn-bg)',
          err: 'var(--pc-err)',
          'err-bg': 'var(--pc-err-bg)',
          info: 'var(--pc-info)',
          'info-bg': 'var(--pc-info-bg)',
          'soon-ink': 'var(--pc-soon-ink)',
          'status-scheduled': 'var(--pc-status-scheduled)',
          'status-confirmed': 'var(--pc-status-confirmed)',
          'status-completed': 'var(--pc-status-completed)',
          'status-cancelled': 'var(--pc-status-cancelled)',
          'status-no-show': 'var(--pc-status-no-show)',
          'tint-5-bg': 'var(--pc-tint-5-bg)',
          'tint-5-fg': 'var(--pc-tint-5-fg)',
          'tint-6-bg': 'var(--pc-tint-6-bg)',
          'tint-6-fg': 'var(--pc-tint-6-fg)',
          'tint-7-bg': 'var(--pc-tint-7-bg)',
          'tint-7-fg': 'var(--pc-tint-7-fg)',
          'tint-8-bg': 'var(--pc-tint-8-bg)',
          'tint-8-fg': 'var(--pc-tint-8-fg)',
          'cal-today': 'var(--pc-cal-today)',
          'cal-off': 'var(--pc-cal-off)',
        },
        status: {
          ok: 'var(--status-ok)',
          warn: 'var(--status-warn)',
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
        '2xl': 'var(--text-2xl)',
        '3xl': 'var(--text-3xl)',
        hero: 'var(--text-hero)',
      },
      lineHeight: {
        tight: 'var(--leading-tight)',
        snug: 'var(--leading-snug)',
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
        'pc-sm': '6px',
        'pc-md': '8px',
        'pc-lg': '10px',
        'pc-xl': '12px',
        'pc-2xl': '14px',
        'pc-3xl': '18px',
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        focus: 'var(--shadow-focus)',
        'pc-card': 'var(--pc-shadow-card)',
        'pc-surface': 'var(--pc-shadow-surface)',
        'pc-pop': 'var(--pc-shadow-pop)',
        'pc-chip': 'var(--pc-shadow-chip)',
        'pc-dialog': 'var(--pc-shadow-dialog)',
        'pc-fab': 'var(--pc-shadow-fab)',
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
        // Plum & Crimson (feature 015)
        'pc-spin': {
          to: { transform: 'rotate(360deg)' },
        },
        'pc-shimmer': {
          from: { backgroundPosition: '0 0' },
          to: { backgroundPosition: '-200% 0' },
        },
        'pc-drawer-in-left': {
          from: { opacity: '0', transform: 'translateX(-24px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'pc-drawer-in-right': {
          from: { opacity: '0', transform: 'translateX(24px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'pc-toast-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'pc-toast-out': {
          from: { opacity: '1', transform: 'none' },
          to: { opacity: '0', transform: 'translateY(8px)' },
        },
        'pc-dialog-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'pc-sheet-in': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'none' },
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
        'pc-spin': 'pc-spin 0.8s linear infinite',
        'pc-shimmer': 'pc-shimmer 1.6s linear infinite',
        'pc-drawer-in-left': 'pc-drawer-in-left 240ms var(--pc-ease) both',
        'pc-drawer-in-right': 'pc-drawer-in-right 240ms var(--pc-ease) both',
        'pc-toast-in': 'pc-toast-in 180ms var(--pc-ease) both',
        'pc-toast-out': 'pc-toast-out 220ms var(--pc-ease) forwards',
        'pc-dialog-in': 'pc-dialog-in 150ms var(--pc-ease) both',
        'pc-sheet-in': 'pc-sheet-in 200ms var(--pc-ease) both',
        'tt-pop': 'tt-pop var(--dur-slow) var(--ease-out-expo) both',
      },
      transitionTimingFunction: {
        'out-expo': 'var(--ease-out-expo)',
        'out-cubic': 'var(--ease-out-cubic)',
        spring: 'var(--ease-spring)',
        pc: 'var(--pc-ease)',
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
