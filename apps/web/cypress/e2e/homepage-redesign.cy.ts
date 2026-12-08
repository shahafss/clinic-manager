/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

/**
 * 014 homepage redesign — signed-out structure and navigation (US1), copy rules
 * (US2), responsive layout (US3), localisation (US4) and the signed-in redirect (US5): a
 * signed-in visit to `/` or `/en` ends on the dashboard (015, FR-044).
 *
 * The entrance animation hides sections until they scroll into view. Tests that
 * assert visibility either scroll to the page end first (the entrance safety net
 * enters every section) or stub `prefers-reduced-motion`. The layout test runs
 * mid-slide on purpose and checks that the document is not wider than the
 * viewport (`scrollWidth <= clientWidth`) and that every section and the sign-up
 * button sit inside the viewport horizontally (the page clips overflow, so
 * `scrollWidth` alone would not reveal cut-off content).
 */

const SECTION_IDS = [
  'hero',
  'section-record',
  'section-reminders',
  'demo-notice',
  'section-types',
  'section-capabilities',
  'section-security',
  'section-faq',
] as const;

/** Sections whose heading is an `<h2>` (the hero owns the page `<h1>`, the demo notice has none). */
const H2_SECTION_IDS = SECTION_IDS.filter((id) => id !== 'hero' && id !== 'demo-notice');

const LOCALES = [
  { locale: 'he', path: '/' },
  { locale: 'en', path: '/en' },
] as const;

const DESKTOP = { width: 1440, height: 900 } as const;
const HEADER_HEIGHT_PX = 78;
const ROUNDING_PX = 1;

// next-intl's locale detection could send an unprefixed path to /en for a browser that sends
// Accept-Language: en; pin Hebrew so the exact-path assertions hold. A prefixed path still wins.
beforeEach(() => {
  cy.setCookie('NEXT_LOCALE', 'he');
});

function visitWithoutMotion(path: string): void {
  cy.visit(path, {
    onBeforeLoad(win) {
      const original = win.matchMedia.bind(win);
      cy.stub(win, 'matchMedia').callsFake((query: string) =>
        query.includes('prefers-reduced-motion')
          ? { ...original(query), matches: true }
          : original(query),
      );
    },
  });
}

describe('014 homepage — signed out (US1)', () => {
  beforeEach(() => {
    cy.viewport(DESKTOP.width, DESKTOP.height);
  });

  it('renders the sections in the specified order with exactly one h1', () => {
    visitWithoutMotion('/');
    cy.get('[data-testid="marketing-home"]').within(() => {
      cy.get(SECTION_IDS.map((id) => `[data-testid="${id}"]`).join(',')).then(($sections) => {
        const ids = $sections.toArray().map((el) => el.getAttribute('data-testid'));
        expect(ids).to.deep.equal([...SECTION_IDS]);
      });
    });
    cy.get('h1').should('have.length', 1);
  });

  it('header sign-up goes to /signup', () => {
    cy.visit('/');
    cy.get('[data-testid="guest-header"] [data-testid="signup-cta"]').click();
    cy.location('pathname').should('eq', '/signup');
  });

  it('header sign-in goes to /login', () => {
    cy.visit('/');
    cy.get('[data-testid="guest-header"] [data-testid="signin-cta"]').click();
    cy.location('pathname').should('eq', '/login');
  });

  [
    { nav: 'guest-nav-features', target: 'section-capabilities' },
    { nav: 'guest-nav-security', target: 'section-security' },
    { nav: 'guest-nav-faq', target: 'section-faq' },
  ].forEach(({ nav, target }) => {
    it(`${nav} scrolls ${target} into view`, () => {
      visitWithoutMotion('/');
      cy.get(`[data-testid="${nav}"]`).click();
      // Retries until the smooth scroll settles with the section just below the sticky header.
      cy.get(`[data-testid="${target}"]`).should(($el) => {
        expect($el[0]!.getBoundingClientRect().top, 'section top under header').to.be.closeTo(
          HEADER_HEIGHT_PX,
          4,
        );
      });
    });
  });

  it('the FAQ link in the guest header on /login opens / at #faq', () => {
    visitWithoutMotion('/login');
    cy.get('[data-testid="guest-nav-faq"]').click();
    cy.location('pathname').should('eq', '/');
    cy.location('hash').should('eq', '#faq');
    cy.get('[data-testid="section-faq"]').should(($el) => {
      const rect = $el[0]!.getBoundingClientRect();
      expect(rect.top).to.be.lessThan(DESKTOP.height);
      expect(rect.bottom).to.be.greaterThan(0);
    });
  });

  it('the Home link from /#faq returns to the top of the page', () => {
    visitWithoutMotion('/#faq');
    cy.window().its('scrollY', { timeout: 6000 }).should('be.greaterThan', 100);
    cy.get('[data-testid="guest-nav-home"]').click();
    cy.window().its('scrollY', { timeout: 6000 }).should('be.lte', 1);
  });

  it('FAQ: first item open, others toggle on click, every summary is focusable', () => {
    visitWithoutMotion('/');
    cy.get('[data-testid="faq-item"]').should('have.length.greaterThan', 1);
    cy.get('[data-testid="faq-item"]').first().should('have.attr', 'open');
    cy.get('[data-testid="faq-item"]').eq(1).should('not.have.attr', 'open');
    cy.get('[data-testid="faq-item"]').eq(1).find('summary').click();
    cy.get('[data-testid="faq-item"]').eq(1).should('have.attr', 'open');
    cy.get('[data-testid="faq-item"]').eq(1).find('summary').click();
    cy.get('[data-testid="faq-item"]').eq(1).should('not.have.attr', 'open');
    cy.get('[data-testid="faq-item"] summary').each(($summary) => {
      // cy.focus() rejects <summary>, so focus it natively and check the active element.
      const summary = $summary[0]!;
      expect(summary.tabIndex, 'summary tabIndex').to.be.at.least(0);
      summary.focus();
      expect(summary.ownerDocument.activeElement, 'focused summary').to.equal(summary);
    });
  });

  it('privacy and terms return 404 while none are published, and the footer links to both', () => {
    ['/privacy', '/terms', '/en/privacy', '/en/terms'].forEach((path) => {
      cy.request({ url: path, failOnStatusCode: false }).its('status').should('eq', 404);
    });
    // T065c: the footer always shows both legal links, in both languages.
    visitWithoutMotion('/');
    cy.get('[data-testid="footer-privacy"]').should('have.attr', 'href', '/privacy');
    cy.get('[data-testid="footer-terms"]').should('have.attr', 'href', '/terms');
    visitWithoutMotion('/en');
    cy.get('[data-testid="footer-privacy"]').should('have.attr', 'href', '/en/privacy');
    cy.get('[data-testid="footer-terms"]').should('have.attr', 'href', '/en/terms');
  });

  LOCALES.forEach(({ locale, path }) => {
    it(`server HTML contains every section and heading (${locale})`, () => {
      cy.request(path).then(({ body }) => {
        expect(typeof body, 'response body').to.equal('string');
        const doc = new DOMParser().parseFromString(String(body), 'text/html');
        expect(
          doc.documentElement.classList.contains('pc-sr'),
          'html.pc-sr in server HTML',
        ).to.equal(false);
        SECTION_IDS.forEach((id) => {
          expect(doc.querySelector(`[data-testid="${id}"]`), `${id} in server HTML`).to.not.equal(
            null,
          );
        });
        const heroHeadings = doc.querySelectorAll('[data-testid="hero"] h1');
        expect(heroHeadings.length, 'hero h1 count').to.equal(1);
        expect(heroHeadings[0]?.textContent?.trim() ?? '', 'hero h1 text').to.not.equal('');
        H2_SECTION_IDS.forEach((id) => {
          const heading = doc.querySelector(`[data-testid="${id}"] h2`)?.textContent?.trim() ?? '';
          expect(heading, `${id} heading in server HTML`).to.not.equal('');
        });
        expect(
          doc.querySelectorAll('[data-testid="faq-item"]').length,
          'faq items',
        ).to.be.greaterThan(1);
      });
    });
  });
});

describe('014 homepage — copy rules (US2)', () => {
  const FORBIDDEN = /4\.9|312|Tel Aviv|Berlin|London|תל אביב|ברלין|לונדון|\bfree\b|חינם|₪|\$/i;

  LOCALES.forEach(({ locale, path }) => {
    it(`has no invented figures, cities or pricing (${locale})`, () => {
      cy.visit(path);
      cy.document().then((doc) => {
        expect(doc.body.innerText, 'visible text').not.to.match(FORBIDDEN);
        // textContent also covers closed FAQ answers, which innerText omits.
        const structural = ['header', 'main', 'footer']
          .map((tag) => doc.querySelector(tag)?.textContent ?? '')
          .join(' ');
        expect(structural, 'header/main/footer text').not.to.match(FORBIDDEN);

        const meta = [
          doc.title,
          doc.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
          doc.querySelector('meta[property="og:title"]')?.getAttribute('content') ?? '',
          doc.querySelector('meta[property="og:description"]')?.getAttribute('content') ?? '',
        ];
        meta.forEach((value) => {
          expect(value, 'metadata present').to.not.equal('');
          expect(value, 'metadata').not.to.match(FORBIDDEN);
        });
      });
    });
  });
});

describe('014 homepage — responsive layout (US3)', () => {
  const WIDTHS = [360, 768, 1024, 1440, 1920] as const;

  WIDTHS.forEach((width) => {
    LOCALES.forEach(({ locale, path }) => {
      it(`${locale} at ${width}px: no horizontal overflow, all sections visible, sign-up visible`, () => {
        cy.viewport(width, 900);
        cy.visit(path);

        cy.get('[data-testid="signup-cta"]').should('be.visible');

        const expectNoOverflow = (): void => {
          cy.window().then((win) => {
            const root = win.document.documentElement;
            expect(root.scrollWidth, 'scrollWidth').to.be.at.most(root.clientWidth);
            const boxes = win.document.querySelectorAll(
              [...SECTION_IDS, 'signup-cta'].map((id) => `[data-testid="${id}"]`).join(','),
            );
            expect(boxes.length, 'checked elements').to.equal(SECTION_IDS.length + 1);
            // In RTL documents Chromium draws the vertical scrollbar on the LEFT,
            // so the visible content area starts after it instead of at x = 0.
            const scrollbarWidth = win.innerWidth - root.clientWidth;
            const isRtl = win.getComputedStyle(root).direction === 'rtl';
            const contentLeft = isRtl ? scrollbarWidth : 0;
            const contentRight = contentLeft + root.clientWidth;
            boxes.forEach((box) => {
              const rect = box.getBoundingClientRect();
              // Sections not yet entered are painted ±56px off their slot by the
              // scroll-entrance transform (clipped by the page, covered by the
              // scrollWidth check above). Measure the laid-out box instead.
              const entranceShiftX = new win.DOMMatrixReadOnly(win.getComputedStyle(box).transform)
                .m41;
              const left = rect.left - entranceShiftX;
              const right = rect.right - entranceShiftX;
              const id = box.getAttribute('data-testid');
              expect(left, `${id} left edge`).to.be.at.least(contentLeft - ROUNDING_PX);
              expect(right, `${id} right edge`).to.be.at.most(contentRight + ROUNDING_PX);
            });
          });
        };

        expectNoOverflow();
        // Scroll to the end straight away: sections are still sliding in here.
        cy.scrollTo('bottom', { duration: 0 });
        expectNoOverflow();

        SECTION_IDS.forEach((id) => {
          cy.get(`[data-testid="${id}"]`).scrollIntoView().should('be.visible');
        });
        cy.scrollTo('bottom', { duration: 0 });
        cy.get('[data-testid="site-footer"]').should('be.visible');
        expectNoOverflow();
      });
    });
  });
});

describe('014 homepage — localisation (US4)', () => {
  const HEBREW = /[֐-׿]/;
  const ALLOWED_HEBREW = ['קליניקה', 'עברית'];

  it('/en is English, left-to-right, with Hebrew only in the wordmark and switcher label', () => {
    // Desktop width so the header navigation (hidden below lg) is rendered too.
    cy.viewport(DESKTOP.width, DESKTOP.height);
    cy.visit('/en');
    cy.get('html').should('have.attr', 'lang', 'en').and('have.attr', 'dir', 'ltr');
    cy.document().then((doc) => {
      const stripAllowed = (text: string): string =>
        ALLOWED_HEBREW.reduce((rest, allowed) => rest.split(allowed).join(''), text);
      expect(stripAllowed(doc.body.innerText), 'visible Hebrew').not.to.match(HEBREW);
      const structural = ['header', 'main', 'footer']
        .map((tag) => doc.querySelector(tag)?.textContent ?? '')
        .join(' ');
      expect(stripAllowed(structural), 'header/main/footer Hebrew').not.to.match(HEBREW);

      const alts = Array.from(doc.querySelectorAll('img')).map(
        (img) => img.getAttribute('alt') ?? '',
      );
      alts.forEach((alt) => {
        expect(alt, 'image alt').not.to.match(HEBREW);
      });
    });
  });

  it('/ is Hebrew, right-to-left', () => {
    cy.visit('/');
    cy.get('html').should('have.attr', 'lang', 'he').and('have.attr', 'dir', 'rtl');
  });
});

describe('014 homepage — signed in (US5)', () => {
  beforeEach(() => {
    // Use a pre-created local account when CYPRESS_HOMEPAGE_TEST_EMAIL/_PASSWORD
    // are set; otherwise sign up a disposable one. The password is a secret, so it
    // is read with cy.env() rather than exposed to the browser via Cypress.expose().
    cy.env(['HOMEPAGE_TEST_EMAIL', 'HOMEPAGE_TEST_PASSWORD']).then((vars) => {
      const emailEnv: unknown = vars.HOMEPAGE_TEST_EMAIL;
      const passwordEnv: unknown = vars.HOMEPAGE_TEST_PASSWORD;
      const configuredEmail = typeof emailEnv === 'string' ? emailEnv : undefined;
      const configuredPassword = typeof passwordEnv === 'string' ? passwordEnv : undefined;

      const email = configuredEmail ?? `homepage-014+${Date.now()}@example.com`;
      const password = configuredPassword ?? VALID_PASSWORD;
      if (!configuredEmail) {
        cy.request({
          method: 'POST',
          url: `${API_URL}/auth/signup`,
          body: {
            clinicName: 'Homepage Test Clinic',
            fullName: 'Homepage Tester',
            email,
            password,
          },
        });
      }
      cy.loginAs(email, password);
    });
  });

  // The signed-in `footer-dashboard` check is removed: a signed-in user can no longer reach a page
  // with the marketing footer until the legal pages are published (FR-044).
  it('sends a signed-in visit to / (and /en) on to the dashboard, with no guest header', () => {
    cy.viewport(DESKTOP.width, DESKTOP.height);
    cy.visit('/');
    cy.location('pathname').should('eq', '/dashboard');
    cy.get('[data-testid="user-avatar"]').should('be.visible');
    cy.get('[data-testid="guest-header"]').should('not.exist');
    cy.visit('/en');
    cy.location('pathname').should('eq', '/en/dashboard');
  });
});
