import type { Config } from 'tailwindcss';

/**
 * Tailwind theme for the Plum & Crimson design system (constitution v1.4.0).
 *
 * Every `pc` token below resolves to a CSS custom property declared in
 * `src/styles/design-system/plum-crimson.css` (the single source of truth), so
 * utilities stay in sync with the design tokens and there is no duplicated literal
 * palette. Everything else is Tailwind's default scale.
 *
 * Preflight (Tailwind's global reset) is DISABLED: `globals.css` carries the project's
 * own small reset, and enabling Preflight would restyle every page.
 * See specs/006-tailwind-setup/research.md.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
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
      },
      fontFamily: {
        pc: ['var(--font-rubik)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'pc-sm': '6px',
        'pc-md': '8px',
        'pc-lg': '10px',
        'pc-xl': '12px',
        'pc-2xl': '14px',
        'pc-3xl': '18px',
      },
      boxShadow: {
        'pc-card': 'var(--pc-shadow-card)',
        'pc-surface': 'var(--pc-shadow-surface)',
        'pc-pop': 'var(--pc-shadow-pop)',
        'pc-chip': 'var(--pc-shadow-chip)',
        'pc-dialog': 'var(--pc-shadow-dialog)',
        'pc-fab': 'var(--pc-shadow-fab)',
      },
      keyframes: {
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
      },
      animation: {
        'pc-spin': 'pc-spin 0.8s linear infinite',
        'pc-shimmer': 'pc-shimmer 1.6s linear infinite',
        'pc-drawer-in-left': 'pc-drawer-in-left 240ms var(--pc-ease) both',
        'pc-drawer-in-right': 'pc-drawer-in-right 240ms var(--pc-ease) both',
        'pc-toast-in': 'pc-toast-in 180ms var(--pc-ease) both',
        'pc-toast-out': 'pc-toast-out 220ms var(--pc-ease) forwards',
        'pc-dialog-in': 'pc-dialog-in 150ms var(--pc-ease) both',
        'pc-sheet-in': 'pc-sheet-in 200ms var(--pc-ease) both',
      },
      transitionTimingFunction: {
        pc: 'var(--pc-ease)',
      },
    },
  },
  plugins: [],
};

export default config;
