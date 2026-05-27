/// <reference types="cypress" />

export {};

/**
 * T217 — SiteHeader v2 layout assertions across desktop + mobile,
 * LTR + RTL. Asserts the grid composition, search pill, chip-pair
 * LanguageSwitcher, and the MobileNavDrawer.
 */
describe('M7.5 SiteHeader v2 — desktop LTR', () => {
  beforeEach(() => {
    cy.viewport(1280, 800);
    cy.visit('/en');
  });

  it('renders the redesigned grid header with all five slots', () => {
    cy.get('[data-testid="site-header"]').should('be.visible');
    cy.get('[data-testid="site-header"]').find('a[data-testid="logo"]').should('be.visible');
    cy.get('[data-testid="site-header-search-pill"]').should('be.visible');
    cy.get('[data-testid="site-header"]').find('nav').should('be.visible');
    cy.get('[data-cy="language-switcher"]').should('be.visible');
    cy.get('[data-testid="site-header"]').contains('Sign in').should('be.visible');
  });

  it('search pill shows the ⌘K kbd hint and focuses input on click', () => {
    cy.get('[data-testid="site-header-search-pill"]').find('kbd').should('contain.text', '⌘');
    cy.get('[data-testid="site-header-search-pill"]').find('input').click();
    cy.focused().should('match', 'input');
  });

  it('LanguageSwitcher renders as a chip pair with one active chip', () => {
    cy.get('[data-cy="language-switcher-chip-he"]').should('be.visible');
    cy.get('[data-cy="language-switcher-chip-en"]').should('be.visible');
    cy.get('[data-cy="language-switcher-chip-en"]').should('have.attr', 'aria-pressed', 'true');
    cy.get('[data-cy="language-switcher-chip-he"]').should('have.attr', 'aria-pressed', 'false');
  });
});

describe('M7.5 SiteHeader v2 — desktop RTL', () => {
  beforeEach(() => {
    cy.viewport(1280, 800);
    cy.visit('/');
  });

  it('mirrors logo to the visual right under dir=rtl', () => {
    cy.get('html').should('have.attr', 'dir', 'rtl');
    cy.get('[data-testid="site-header"]')
      .find('a[data-testid="logo"]')
      .then(($logo) => {
        const logoRect = $logo[0]!.getBoundingClientRect();
        const viewportWidth = Cypress.config('viewportWidth');
        expect(logoRect.left, 'logo sits in the right half under RTL').to.be.greaterThan(
          viewportWidth / 2,
        );
      });
  });

  it('sign-in CTA mirrors to the visual left under dir=rtl', () => {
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

describe('M7.5 SiteHeader v2 — mobile', () => {
  beforeEach(() => {
    cy.viewport(375, 812);
    cy.visit('/');
  });

  it('collapses to logo + menu icon at mobile width', () => {
    cy.get('[data-testid="site-header"]').should('be.visible');
    cy.get('[data-testid="site-header"]').find('a[data-testid="logo"]').should('be.visible');
    cy.get('[data-testid="mobile-menu-button"]').should('be.visible');
    cy.get('[data-testid="site-header-search-pill"]').should('not.be.visible');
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
