/// <reference types="cypress" />

export {};

/**
 * T216 — Asserts every M7.5 design token is registered in the global :root.
 * Guards against tokens-file deletion regression and against a next/font
 * mis-wire (the two `--font-*` tokens are populated by next/font on <body>;
 * the rest by tokens.css on <html>).
 */
describe('M7.5 Design tokens — :root exposes the Phase 7.5 token set', () => {
  const TOKENS_ON_ROOT = [
    '--color-bone',
    '--color-bone-soft',
    '--color-bone-deep',
    '--color-ink',
    '--color-ink-2',
    '--color-slate-700',
    '--color-slate-500',
    '--color-slate-400',
    '--color-slate-300',
    '--color-line',
    '--color-line-soft',
    '--color-clay',
    '--color-clay-deep',
    '--color-clay-soft',
    '--color-teal',
    '--color-teal-deep',
    '--color-teal-soft',
    '--color-blush',
    '--radius-xl',
    '--radius-pill',
    '--shadow-lg',
    '--motion-slow',
  ] as const;

  const FONT_TOKENS_ON_BODY = ['--font-serif', '--font-sans-display'] as const;

  beforeEach(() => {
    cy.visit('/');
  });

  TOKENS_ON_ROOT.forEach((name) => {
    it(`exposes ${name} on documentElement`, () => {
      cy.document().then((doc) => {
        const value = getComputedStyle(doc.documentElement).getPropertyValue(name).trim();
        expect(value, `${name} should resolve to a non-empty value`).to.not.equal('');
      });
    });
  });

  FONT_TOKENS_ON_BODY.forEach((name) => {
    it(`exposes ${name} on body (set by next/font)`, () => {
      cy.document().then((doc) => {
        const value = getComputedStyle(doc.body).getPropertyValue(name).trim();
        expect(value, `${name} should resolve to a non-empty value`).to.not.equal('');
      });
    });
  });
});
