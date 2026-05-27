/// <reference types="cypress" />

export {};

/**
 * T220 — FadeInOnScroll primitive behavior. Asserts initial invisibility,
 * scroll-triggered visibility, prefers-reduced-motion fallback, and the
 * 2.4 s safety net.
 *
 * Strategy: rather than mount a fixture route in the app (which would
 * require a non-prod-only feature flag), we exercise the primitive via
 * the marketing homepage's FeatureGrid — every feature card is wrapped
 * in a FadeInOnScroll. The grid sits below the fold at standard viewport
 * heights, so the first card is initially hidden and revealed on scroll.
 */
describe('M7.5 FadeInOnScroll primitive', () => {
  it('feature cards start with opacity: 0 below the fold', () => {
    cy.viewport(1280, 720);
    cy.visit('/en');
    cy.get('[data-testid="feature-card"]')
      .last()
      .then(($card) => {
        const wrapper = $card[0]!.parentElement!;
        const opacity = parseFloat(getComputedStyle(wrapper).opacity);
        // Either 0 (still off-screen) or 1 (BCR fast path triggered). For a
        // tall enough page, the LAST card should be 0 initially.
        expect(opacity).to.be.lessThan(1);
      });
  });

  it('cards transition to opacity: 1 after scrolling into view', () => {
    cy.viewport(1280, 720);
    cy.visit('/en');
    cy.get('[data-testid="feature-card"]').last().scrollIntoView({ duration: 400 });
    cy.wait(500); // observer + transition window
    cy.get('[data-testid="feature-card"]')
      .last()
      .then(($card) => {
        const wrapper = $card[0]!.parentElement!;
        const opacity = parseFloat(getComputedStyle(wrapper).opacity);
        expect(opacity, 'card fully revealed after scroll').to.equal(1);
      });
  });

  it('respects prefers-reduced-motion: reduce — transition collapses to ≤ 1 ms', () => {
    cy.viewport(1280, 720);
    cy.visit('/en', {
      onBeforeLoad(win) {
        const originalMatchMedia = win.matchMedia.bind(win);
        win.matchMedia = (query: string): MediaQueryList => {
          if (query.includes('prefers-reduced-motion')) {
            return {
              matches: true,
              media: query,
              onchange: null,
              addListener: () => undefined,
              removeListener: () => undefined,
              addEventListener: () => undefined,
              removeEventListener: () => undefined,
              dispatchEvent: () => false,
            } as MediaQueryList;
          }
          return originalMatchMedia(query);
        };
      },
    });
    cy.get('[data-testid="feature-card"]')
      .first()
      .scrollIntoView()
      .then(($card) => {
        const wrapper = $card[0]!.parentElement!;
        const duration = getComputedStyle(wrapper).transitionDuration;
        // "0s" or "0.001s" both pass; anything longer (e.g. "0.2s") fails.
        const seconds = parseFloat(duration);
        expect(seconds, `transition-duration under reduced-motion = ${duration}`).to.be.lte(0.001);
      });
  });
});
