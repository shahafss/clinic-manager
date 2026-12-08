/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

/**
 * 015 app redesign foundation: the one 78px header (both sets), the six-link
 * navigation and its drawer, the "coming soon" pages, the not-found and error
 * screens, the signed-in redirect from the homepage, and the four auth pages.
 *
 * This spec never calls `cy.resetDb()` (it wipes the API's database). Like
 * homepage-redesign.cy.ts it signs in with a pre-created local account when
 * CYPRESS_HOMEPAGE_TEST_EMAIL / CYPRESS_HOMEPAGE_TEST_PASSWORD are set, and
 * otherwise signs up a disposable one (an insert, no wipe). The password is read
 * with cy.env(), not exposed to the browser. `/test-throw` is served only when
 * the web server runs with ENABLE_TEST_ROUTES=1 (set in CI).
 */

const HEADER_HEIGHT_PX = 78;
const HEIGHT_TOLERANCE_PX = 0.5;
const NAV_SEGMENTS = [
  'dashboard',
  'calendar',
  'patients',
  'treatment-types',
  'reminders',
  'receipts',
] as const;
const DESKTOP = { width: 1280, height: 720 } as const;

const LOCALES = [
  { locale: 'he', prefix: '' },
  { locale: 'en', prefix: '/en' },
] as const;

const AUTH_PATHS = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password?token=cypress',
] as const;

/** Signs in without touching the database's contents; the email is stored as the `accountEmail` alias. */
function signIn(): void {
  cy.env(['HOMEPAGE_TEST_EMAIL', 'HOMEPAGE_TEST_PASSWORD']).then((vars) => {
    const emailEnv: unknown = vars.HOMEPAGE_TEST_EMAIL;
    const passwordEnv: unknown = vars.HOMEPAGE_TEST_PASSWORD;
    const configuredEmail = typeof emailEnv === 'string' ? emailEnv : undefined;
    const configuredPassword = typeof passwordEnv === 'string' ? passwordEnv : undefined;

    const email = configuredEmail ?? `foundation-015+${Date.now()}@example.com`;
    const password = configuredPassword ?? VALID_PASSWORD;
    if (!configuredEmail) {
      cy.request({
        method: 'POST',
        url: `${API_URL}/auth/signup`,
        body: {
          clinicName: 'Foundation Test Clinic',
          fullName: 'Foundation Tester',
          email,
          password,
        },
      });
    }
    cy.loginAs(email, password);
    cy.wrap(email, { log: false }).as('accountEmail');
  });
}

// next-intl's locale detection could send an unprefixed path to /en for a browser that sends
// Accept-Language: en; pin Hebrew so the exact-path assertions hold. A prefixed path still wins.
beforeEach(() => {
  cy.setCookie('NEXT_LOCALE', 'he');
});

function expectHeaderHeight(): void {
  cy.get('[data-testid="site-header"]').should(($header) => {
    expect($header[0]!.getBoundingClientRect().height, 'header height').to.be.closeTo(
      HEADER_HEIGHT_PX,
      HEIGHT_TOLERANCE_PX,
    );
  });
}

function expectNoSidewaysScroll(): void {
  cy.window().should((win) => {
    expect(win.document.documentElement.scrollWidth, 'scrollWidth').to.be.at.most(win.innerWidth);
  });
}

describe('015 header — signed out', () => {
  beforeEach(() => {
    cy.viewport(DESKTOP.width, DESKTOP.height);
  });

  ['/', '/login'].forEach((path) => {
    it(`is ${HEADER_HEIGHT_PX}px high on ${path}`, () => {
      cy.visit(path);
      cy.get('[data-testid="guest-header"]').should('be.visible');
      expectHeaderHeight();
    });
  });
});

describe('015 header and navigation — signed in', () => {
  beforeEach(() => {
    signIn();
  });

  ['/dashboard', '/calendar', '/reminders'].forEach((path) => {
    it(`is ${HEADER_HEIGHT_PX}px high on ${path}`, () => {
      cy.viewport(DESKTOP.width, DESKTOP.height);
      cy.visit(path);
      cy.get('[data-testid="app-header-items"]').should('be.visible');
      expectHeaderHeight();
    });
  });

  it('shows the six navigation links in order at 1280px, with the current page marked', () => {
    cy.viewport(1280, 800);
    cy.visit('/reminders');
    cy.get('[data-testid="app-header-items"]').should('be.visible');
    cy.get('[data-testid^="appnav-"]').should(($links) => {
      const ids = $links.toArray().map((el) => el.getAttribute('data-testid'));
      expect(ids).to.deep.equal(NAV_SEGMENTS.map((segment) => `appnav-${segment}`));
    });
    NAV_SEGMENTS.forEach((segment) => {
      cy.get(`[data-testid="appnav-${segment}"]`).should('be.visible');
    });
    cy.get('[data-testid="appnav-reminders"]').should('have.attr', 'aria-current', 'page');
    cy.get('[aria-current="page"][data-testid^="appnav-"]').should('have.length', 1);
  });

  [1000, 390].forEach((width) => {
    describe(`at ${width}px`, () => {
      beforeEach(() => {
        cy.viewport(width, 800);
        cy.visit('/dashboard');
        cy.get('[data-testid="mobile-menu-button"]').should('be.visible');
      });

      it('hides the header links and shows them in the drawer with the account controls', () => {
        cy.get('[data-testid^="appnav-"]').each(($link) => {
          cy.wrap($link).should('not.be.visible');
        });
        cy.get('[data-testid="mobile-menu-button"]').click();
        cy.get('[data-testid="mobile-nav-drawer"]').should('be.visible');
        NAV_SEGMENTS.forEach((segment) => {
          cy.get(`[data-testid="drawernav-${segment}"]`).should('be.visible');
        });
        cy.get('[data-testid="mobile-nav-drawer"] [data-testid="language-switcher"]').should(
          'be.visible',
        );
        cy.get<string>('@accountEmail').then((email) => {
          cy.get('[data-testid="drawer-account-email"]').should('be.visible').and('contain', email);
        });
        cy.get('[data-testid="drawer-signout"]').should('be.visible');
      });

      it('closes with the close button', () => {
        cy.get('[data-testid="mobile-menu-button"]').click();
        cy.get('[data-testid="mobile-nav-drawer"]').should('be.visible');
        cy.get('[data-testid="mobile-nav-drawer-close"]').click();
        cy.get('[data-testid="mobile-nav-drawer"]').should('not.be.visible');
      });

      it('closes with Escape', () => {
        cy.get('[data-testid="mobile-menu-button"]').click();
        cy.get('[data-testid="mobile-nav-drawer"]').should('be.visible');
        cy.press(Cypress.Keyboard.Keys.ESC);
        cy.get('[data-testid="mobile-nav-drawer"]').should('not.be.visible');
      });
    });
  });
});

describe('015 "coming soon" pages', () => {
  describe('signed in', () => {
    beforeEach(() => {
      signIn();
    });

    ['reminders', 'receipts'].forEach((feature) => {
      it(`/${feature} shows the page with no field, table or figure`, () => {
        cy.viewport(DESKTOP.width, DESKTOP.height);
        cy.visit(`/${feature}`);
        cy.get('[data-testid="coming-soon-page"]')
          .should('be.visible')
          .and('have.attr', 'data-feature', feature)
          .within(() => {
            cy.get('input').should('not.exist');
            cy.get('table').should('not.exist');
          });
        cy.get('[data-testid="coming-soon-page"]').invoke('text').should('not.match', /\d/);
        cy.get(`[data-testid="appnav-${feature}"]`).should('have.attr', 'aria-current', 'page');
      });
    });
  });

  describe('signed out', () => {
    ['/reminders', '/receipts'].forEach((path) => {
      it(`${path} redirects to /login`, () => {
        cy.visit(path);
        cy.location('pathname').should('eq', '/login');
      });
    });
  });
});

describe('015 system screens', () => {
  LOCALES.forEach(({ locale, prefix }) => {
    it(`${prefix}/no-such-page shows the not-found page with one h1 (${locale})`, () => {
      cy.on('uncaught:exception', () => false);
      cy.visit(`${prefix}/no-such-page`, { failOnStatusCode: false });
      cy.get('[data-testid="not-found-page"]', { timeout: 10_000 }).should('be.visible');
      cy.get('h1').should('have.length', 1);
    });

    it(`${prefix}/test-throw shows the error boundary with a retry button (${locale})`, () => {
      // The throw is intentional and happens during SSR too, so the document is a 500.
      cy.on('uncaught:exception', () => false);
      cy.visit(`${prefix}/test-throw`, { failOnStatusCode: false });
      cy.get('[data-testid="app-error-boundary"]', { timeout: 10_000 }).should('be.visible');
      cy.get('[data-testid="error-boundary-retry"]').should('be.visible');
    });
  });
});

describe('015 homepage and legal pages for a signed-in user (FR-044)', () => {
  beforeEach(() => {
    signIn();
  });

  it('sends a visit to / on to /dashboard', () => {
    cy.visit('/');
    cy.location('pathname').should('eq', '/dashboard');
  });

  it('sends a visit to /en on to /en/dashboard', () => {
    cy.visit('/en');
    cy.location('pathname').should('eq', '/en/dashboard');
  });

  it('keeps /privacy open (it returns 404 until the document is written)', () => {
    cy.visit('/privacy', { failOnStatusCode: false });
    cy.location('pathname').should('eq', '/privacy');
  });
});

describe('015 auth pages', () => {
  LOCALES.forEach(({ locale, prefix }) => {
    AUTH_PATHS.forEach((path) => {
      const url = `${prefix}${path}`;

      it(`${url}: card inside the window, steady height, Rubik inputs (${locale})`, () => {
        cy.viewport(DESKTOP.width, DESKTOP.height);
        // An invalid client-side submit must not reach the API; the session check's refresh is not a submit.
        const apiPosts: string[] = [];
        cy.intercept('POST', '/api/**', (req) => {
          if (!req.url.includes('/auth/refresh')) {
            apiPosts.push(req.url);
          }
          req.continue();
        });

        cy.visit(url);
        cy.get('html').should('have.attr', 'dir', locale === 'he' ? 'rtl' : 'ltr');
        cy.get('[data-testid="auth-card"]').should('be.visible');

        cy.get('[data-testid="auth-card"]').then(($card) => {
          const rect = $card[0]!.getBoundingClientRect();
          expect(rect.top, 'card top below the header').to.be.at.least(
            HEADER_HEIGHT_PX - HEIGHT_TOLERANCE_PX,
          );
          expect(rect.bottom, 'card bottom inside the window').to.be.at.most(DESKTOP.height);
        });
        cy.document().should((doc) => {
          expect(doc.documentElement.scrollHeight, 'no page scrollbar').to.be.at.most(
            doc.documentElement.clientHeight,
          );
        });

        cy.get('[data-testid="auth-card"] input:not([type="hidden"])').each(($input) => {
          expect(getComputedStyle($input[0]!).fontFamily, 'input font').to.match(/rubik/i);
        });

        // A late font swap must not change the height between the two readings.
        cy.document().its('fonts.status').should('eq', 'loaded');
        cy.get('[data-testid="auth-card"]').then(($card) => {
          const heightBefore = $card[0]!.getBoundingClientRect().height;
          cy.get('[data-testid="auth-card"] button[type="submit"]').click();
          cy.get('[data-testid="auth-card"] [role="alert"]').should('be.visible');
          cy.get('[data-testid="auth-card"]').should(($after) => {
            expect($after[0]!.getBoundingClientRect().height, 'card height after error').to.equal(
              heightBefore,
            );
          });
          cy.wrap(apiPosts).should('have.length', 0);
        });
      });
    });
  });
});

describe('015 no sideways scrolling at 360px', () => {
  beforeEach(() => {
    cy.viewport(360, 800);
  });

  ['/', '/en', '/login', '/en/login', '/signup', '/forgot-password', '/en/no-such-page'].forEach(
    (path) => {
      it(`${path} signed out`, () => {
        cy.on('uncaught:exception', () => false);
        cy.visit(path, { failOnStatusCode: false });
        cy.get('[data-testid="site-header"]').should('be.visible');
        expectNoSidewaysScroll();
      });
    },
  );

  describe('signed in', () => {
    beforeEach(() => {
      signIn();
    });

    ['/reminders', '/en/receipts'].forEach((path) => {
      it(`${path}`, () => {
        cy.visit(path);
        cy.get('[data-testid="coming-soon-page"]').should('be.visible');
        expectNoSidewaysScroll();
      });
    });
  });
});
