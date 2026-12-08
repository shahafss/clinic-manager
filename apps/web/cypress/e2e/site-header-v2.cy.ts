/// <reference types="cypress" />

export {};

/**
 * AppHeader (global, auth-aware) — layout assertions across desktop + mobile,
 * LTR + RTL. Replaces the former M7.5 "SiteHeader v2" spec after the Phase-4.1
 * header consolidation: SiteHeader + DashboardTopNav → a single AppHeader.
 *
 * Guest view: Plum & Crimson wordmark, marketing nav (Home/Features/Security/FAQ),
 * chip-pair LanguageSwitcher, and Sign-in / Sign-up links. (The decorative guest
 * search pill was removed; patient search is an authenticated-only affordance.)
 * 015 keeps every hook asserted here on the one 78px header; the signed-in set
 * is covered by app-redesign-foundation.cy.ts.
 */
describe('AppHeader — guest, desktop LTR', () => {
  beforeEach(() => {
    cy.viewport(1280, 800);
    cy.visit('/en');
  });

  it('renders the consolidated header with brand, nav, language switcher, and sign-in', () => {
    cy.get('[data-testid="site-header"]').should('be.visible');
    cy.get('[data-testid="site-header"]').find('a[data-testid="logo"]').should('be.visible');
    cy.get('[data-testid="site-header"]').find('nav').should('be.visible');
    cy.get('[data-cy="language-switcher"]').should('be.visible');
    cy.get('[data-testid="site-header"] [data-testid="signin-cta"]').should('be.visible');
  });

  it('does NOT render a guest search pill (search is authenticated-only)', () => {
    cy.get('[data-testid="site-header-search-pill"]').should('not.exist');
  });

  it('LanguageSwitcher renders as a chip pair with one active chip', () => {
    cy.get('[data-cy="language-switcher-chip-he"]').should('be.visible');
    cy.get('[data-cy="language-switcher-chip-en"]').should('be.visible');
    cy.get('[data-cy="language-switcher-chip-en"]').should('have.attr', 'aria-pressed', 'true');
    cy.get('[data-cy="language-switcher-chip-he"]').should('have.attr', 'aria-pressed', 'false');
  });
});

describe('AppHeader — guest, desktop RTL', () => {
  beforeEach(() => {
    cy.viewport(1280, 800);
    cy.visit('/');
  });

  it('mirrors the brand to the visual right under dir=rtl', () => {
    cy.get('html').should('have.attr', 'dir', 'rtl');
    cy.get('[data-testid="site-header"]')
      .find('a[data-testid="logo"]')
      .then(($logo) => {
        const logoRect = $logo[0]!.getBoundingClientRect();
        const viewportWidth = Cypress.config('viewportWidth');
        expect(logoRect.left, 'brand sits in the right half under RTL').to.be.greaterThan(
          viewportWidth / 2,
        );
      });
  });

  it('mirrors the sign-in CTA to the visual left under dir=rtl', () => {
    cy.get('[data-testid="site-header"]')
      .find('[data-testid="signin-cta"]')
      .then(($cta) => {
        const ctaRect = $cta[0]!.getBoundingClientRect();
        const viewportWidth = Cypress.config('viewportWidth');
        expect(ctaRect.right, 'sign-in CTA in left half under RTL').to.be.lessThan(
          viewportWidth / 2,
        );
      });
  });
});

describe('AppHeader — mobile', () => {
  beforeEach(() => {
    cy.viewport(375, 812);
    cy.visit('/');
  });

  it('collapses the desktop nav and shows the hamburger at mobile width', () => {
    cy.get('[data-testid="site-header"]').should('be.visible');
    cy.get('[data-testid="site-header"]').find('a[data-testid="logo"]').should('be.visible');
    cy.get('[data-testid="mobile-menu-button"]').should('be.visible');
    cy.get('[data-testid="site-header"]').find('nav').should('not.be.visible');
  });

  it('opens the MobileNavDrawer when the menu icon is tapped', () => {
    cy.get('[data-testid="mobile-menu-button"]').click();
    cy.get('[data-testid="mobile-nav-drawer"]').should('be.visible');
    cy.get('[data-testid="mobile-nav-drawer"]').find('a').its('length').should('be.gte', 1);
  });

  it('closes the drawer via the close button', () => {
    cy.get('[data-testid="mobile-menu-button"]').click();
    cy.get('[data-testid="mobile-nav-drawer"]').should('be.visible');
    cy.get('[data-testid="mobile-nav-drawer-close"]').click();
    cy.get('[data-testid="mobile-nav-drawer"]').should('not.be.visible');
  });
});
