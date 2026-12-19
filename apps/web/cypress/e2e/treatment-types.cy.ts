/// <reference types="cypress" />

import { API_URL } from '../support/constants';
import { createTreatmentType, signupFreshClinic } from '../support/seedHelpers';

/**
 * The treatment-types page in Plum & Crimson (018; it also takes over feature 010's missing
 * end-to-end test): the list and its filter, the add / edit dialog, the on / off switch and
 * the empty state, then the dialog on a phone.
 *
 * `signupFreshClinic` resets the database and signs up a clinic, which the API starts with
 * three treatment types (Cosmetic, General consultation, Pain relief). The two seeded here
 * bring it to five: four active, one inactive. Everything goes through the real API except
 * where a test says it stubs a response. Texts are the English messages (`/en/...`);
 * everything else is found by its hook.
 */

const PAGE_PATH = '/en/treatment-types';
const DESKTOP = { width: 1280, height: 900 };
const PHONE = { width: 390, height: 844 };

const ACTIVE_ORDER = ['Acupuncture', 'Cosmetic', 'General consultation', 'Pain relief'] as const;
const INACTIVE_NAME = 'Old massage';
const TYPE_COUNT = 5;

const TOGGLE_FAILED = "The change wasn't saved. Try again.";

type Filter = 'all' | 'active' | 'inactive';

interface TreatmentTypeRow {
  name: string;
  colorHex: string;
  defaultPriceCents: number | null;
  isActive: boolean;
}

function filterButton(filter: Filter): Cypress.Chainable<JQuery<HTMLElement>> {
  return cy.get(`[data-testid="treatment-types-filter"] [data-filter="${filter}"]`);
}

function rowOf(name: string): Cypress.Chainable<JQuery<HTMLElement>> {
  return cy.contains('[data-testid="treatment-type-row"]', name);
}

function dialog(): Cypress.Chainable<JQuery<HTMLElement>> {
  return cy.get('[data-testid="treatment-type-dialog"]');
}

describe('Treatment types (018)', () => {
  let accessToken: string;

  beforeEach(() => {
    signupFreshClinic('treatment-types').then((session) => {
      accessToken = session.accessToken;
      createTreatmentType(accessToken, {
        name: 'Acupuncture',
        defaultDurationMin: 45,
        colorHex: '#0c5a4b',
        defaultPriceCents: 28000,
      });
      createTreatmentType(accessToken, {
        name: INACTIVE_NAME,
        defaultDurationMin: 60,
        colorHex: '#8a3319',
        defaultPriceCents: null,
        isActive: false,
      });
    });
  });

  function visitPage(): void {
    cy.visit(PAGE_PATH);
    cy.get('[data-testid="treatment-type-row"]').should('have.length', TYPE_COUNT);
  }

  function serverTypes(): Cypress.Chainable<TreatmentTypeRow[]> {
    return cy
      .request<TreatmentTypeRow[]>({
        method: 'GET',
        url: `${API_URL}/treatment-types`,
        qs: { includeInactive: true },
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      .then((res) => res.body);
  }

  describe('on a computer', () => {
    beforeEach(() => {
      cy.viewport(DESKTOP.width, DESKTOP.height);
    });

    it("lists the clinic's types from the API: active first, then inactive, with length, price and status", () => {
      visitPage();

      cy.get('[data-testid="treatment-types-table"]').should('be.visible');
      cy.get('[data-testid="treatment-types-skeleton"]').should('not.exist');
      cy.get('[data-testid="treatment-types-error"]').should('not.exist');

      ACTIVE_ORDER.forEach((name, index) => {
        cy.get('[data-testid="treatment-type-row"]')
          .eq(index)
          .should('have.attr', 'data-active', 'true')
          .and('contain.text', name)
          .and('contain.text', 'Active');
      });
      cy.get('[data-testid="treatment-type-row"]')
        .eq(ACTIVE_ORDER.length)
        .should('have.attr', 'data-active', 'false')
        .and('contain.text', INACTIVE_NAME)
        .and('contain.text', 'Inactive')
        .and('contain.text', '60 min')
        .and('contain.text', '—');

      rowOf('Acupuncture').should('contain.text', '45 min').and('contain.text', '₪280');
      rowOf('General consultation').should('contain.text', '60 min').and('contain.text', '₪300');
      rowOf('Pain relief').should('contain.text', '30 min').and('contain.text', '₪250');
    });

    it('the three filters show their counts and their rows', () => {
      visitPage();

      filterButton('all').should('have.text', 'All5').and('have.attr', 'aria-pressed', 'true');
      filterButton('active')
        .should('have.text', 'Active4')
        .and('have.attr', 'aria-pressed', 'false');
      filterButton('inactive')
        .should('have.text', 'Inactive1')
        .and('have.attr', 'aria-pressed', 'false');

      filterButton('active').click();
      filterButton('active').should('have.attr', 'aria-pressed', 'true');
      cy.get('[data-testid="treatment-type-row"]').should('have.length', ACTIVE_ORDER.length);
      cy.get('[data-testid="treatment-type-row"][data-active="false"]').should('not.exist');

      filterButton('inactive').click();
      filterButton('inactive').should('have.attr', 'aria-pressed', 'true');
      cy.get('[data-testid="treatment-type-row"]')
        .should('have.length', 1)
        .and('contain.text', INACTIVE_NAME);

      filterButton('all').click();
      cy.get('[data-testid="treatment-type-row"]').should('have.length', TYPE_COUNT);
    });

    it('adds a type with a chosen swatch', () => {
      visitPage();
      cy.intercept('POST', '**/treatment-types').as('create');

      cy.get('[data-testid="treatment-types-add"]').click();
      dialog().should('be.visible').find('h2').should('have.text', 'Add treatment type');
      cy.focused().should('have.id', 'tt-name');

      cy.get('#tt-name').type('Swatch Treatment');
      cy.get('#tt-duration').type('50');
      cy.get('#tt-price').type('120.5');
      cy.get('[data-testid="treatment-type-swatch"][data-index="0"]').should(
        'have.attr',
        'aria-checked',
        'true',
      );
      cy.get('[data-testid="treatment-type-swatch"][data-index="2"]').click();
      cy.get('[data-testid="treatment-type-swatch"][data-index="2"]').should(
        'have.attr',
        'aria-checked',
        'true',
      );
      cy.get('[data-testid="treatment-type-swatch"][aria-checked="true"]').should('have.length', 1);
      cy.get('#tt-color-code').should('have.value', '4a2f9e');
      // 50 minutes is long enough for the calendar block to show its full content.
      cy.get('[data-testid="treatment-type-preview"]')
        .should('be.visible')
        .and('contain.text', 'Swatch Treatment')
        .and('contain.text', '12:15');

      cy.get('[data-testid="treatment-type-save"]').click();

      cy.wait('@create').then((interception) => {
        expect(interception.response?.statusCode).to.equal(201);
        expect(interception.request.body).to.deep.equal({
          name: 'Swatch Treatment',
          defaultDurationMin: 50,
          colorHex: '#4a2f9e',
          defaultPriceCents: 12050,
        });
      });
      dialog().should('not.exist');
      rowOf('Swatch Treatment')
        .should('have.attr', 'data-active', 'true')
        .and('contain.text', '50 min')
        .and('contain.text', '₪120.50');
      filterButton('all').should('have.text', 'All6');
      filterButton('active').should('have.text', 'Active5');
    });

    it('a swatch can be chosen with the keyboard', () => {
      visitPage();

      cy.get('[data-testid="treatment-types-add"]').click();
      cy.get('[data-testid="treatment-type-swatch"][data-index="0"]').focus();
      cy.press(Cypress.Keyboard.Keys.RIGHT);

      // English is left to right: the right arrow moves to the next swatch (#1b4b86).
      cy.get('[data-testid="treatment-type-swatch"][data-index="1"]')
        .should('have.attr', 'aria-checked', 'true')
        .and('be.focused');
      cy.get('[data-testid="treatment-type-swatch"][data-index="0"]').should(
        'have.attr',
        'aria-checked',
        'false',
      );
      cy.get('#tt-color-code').should('have.value', '1b4b86');
    });

    it('adds a type with a colour code typed in (no swatch matches it)', () => {
      visitPage();
      cy.intercept('POST', '**/treatment-types').as('create');

      cy.get('[data-testid="treatment-types-add"]').click();
      cy.get('#tt-name').type('Custom Colour');
      cy.get('#tt-duration').type('20');
      cy.get('#tt-color-code').clear();
      cy.get('#tt-color-code').type('ff8800');
      cy.get('[data-testid="treatment-type-swatch"][aria-checked="true"]').should('not.exist');

      cy.get('[data-testid="treatment-type-save"]').click();

      cy.wait('@create').its('request.body').should('deep.equal', {
        name: 'Custom Colour',
        defaultDurationMin: 20,
        colorHex: '#ff8800',
        defaultPriceCents: null,
      });
      dialog().should('not.exist');
      rowOf('Custom Colour').should('contain.text', '20 min').and('contain.text', '—');
    });

    it('editing a type with an old colour and saving it unchanged keeps its colour and price', () => {
      visitPage();
      cy.intercept('PATCH', '**/treatment-types/*').as('update');

      rowOf('General consultation').find('[data-testid="treatment-type-edit"]').click();

      dialog().should('be.visible').find('h2').should('have.text', 'Edit treatment type');
      cy.get('#tt-name').should('have.value', 'General consultation');
      cy.get('#tt-duration').should('have.value', '60');
      cy.get('#tt-price').should('have.value', '300');
      // #3B82F6 is not one of the eight swatches: none is chosen, and the code shows as saved.
      cy.get('[data-testid="treatment-type-swatch"][aria-checked="true"]').should('not.exist');
      cy.get('#tt-color-code').should('have.value', '3B82F6');

      cy.get('[data-testid="treatment-type-save"]').should('have.text', 'Save changes').click();

      cy.wait('@update').its('request.body').should('deep.equal', {
        name: 'General consultation',
        defaultDurationMin: 60,
        colorHex: '#3B82F6',
        defaultPriceCents: 30000,
      });
      dialog().should('not.exist');
      serverTypes().then((types) => {
        const saved = types.find((type) => type.name === 'General consultation');
        expect(saved?.colorHex).to.equal('#3B82F6');
        expect(saved?.defaultPriceCents).to.equal(30000);
      });
    });

    it('shows the validation errors after an empty save and sends nothing', () => {
      visitPage();
      cy.intercept('POST', '**/treatment-types').as('create');

      cy.get('[data-testid="treatment-types-add"]').click();
      // No error before the first save attempt.
      cy.get('#tt-name-error').should('not.exist');
      cy.get('#tt-duration-error').should('not.exist');

      cy.get('[data-testid="treatment-type-save"]').click();

      cy.get('#tt-name-error').should('contain.text', 'Give the treatment a name.');
      cy.get('#tt-duration-error').should('contain.text', 'Enter a valid duration in minutes.');
      // The price is optional: empty is valid.
      cy.get('#tt-price-error').should('not.exist');
      cy.focused().should('have.id', 'tt-name');
      dialog().should('be.visible');
      cy.get('@create.all').should('have.length', 0);
    });

    it('a name that is already taken (409) keeps the dialog open with its message', () => {
      visitPage();
      cy.intercept('POST', '**/treatment-types').as('create');

      cy.get('[data-testid="treatment-types-add"]').click();
      cy.get('#tt-name').type('Cosmetic');
      cy.get('#tt-duration').type('30');
      cy.get('[data-testid="treatment-type-save"]').click();

      cy.wait('@create').its('response.statusCode').should('eq', 409);
      cy.get('[data-testid="treatment-type-error"]')
        .should('be.visible')
        .and('contain.text', 'A treatment type with this name already exists.');
      dialog().should('be.visible');
      cy.get('#tt-name').should('have.value', 'Cosmetic');
      serverTypes().then((types) => {
        expect(types, 'nothing was added').to.have.length(TYPE_COUNT);
      });
    });

    it('the switch turns a type off and on, and the counts follow', () => {
      visitPage();
      cy.intercept('PATCH', '**/treatment-types/*').as('toggle');

      rowOf('Acupuncture')
        .find('[data-testid="treatment-type-switch"]')
        .should('have.attr', 'aria-checked', 'true')
        .and('have.attr', 'aria-label', 'Deactivate Acupuncture')
        .click();

      cy.wait('@toggle').its('request.body').should('deep.equal', { isActive: false });
      rowOf('Acupuncture').should('have.attr', 'data-active', 'false');
      rowOf('Acupuncture')
        .find('[data-testid="treatment-type-switch"]')
        .should('have.attr', 'aria-checked', 'false')
        .and('have.attr', 'aria-label', 'Activate Acupuncture');
      filterButton('active').should('have.text', 'Active3');
      filterButton('inactive').should('have.text', 'Inactive2');

      rowOf('Acupuncture').find('[data-testid="treatment-type-switch"]').click();

      cy.wait('@toggle').its('request.body').should('deep.equal', { isActive: true });
      rowOf('Acupuncture').should('have.attr', 'data-active', 'true');
      filterButton('active').should('have.text', 'Active4');
      filterButton('inactive').should('have.text', 'Inactive1');
    });

    it('a failed switch change shows the toast and the switch keeps the real state', () => {
      visitPage();
      cy.intercept('PATCH', '**/treatment-types/*', {
        statusCode: 500,
        body: { message: 'stubbed failure' },
      }).as('toggle');

      rowOf('Acupuncture').find('[data-testid="treatment-type-switch"]').click();

      cy.wait('@toggle');
      cy.get('[data-testid="toast"]').should('contain.text', TOGGLE_FAILED);
      rowOf('Acupuncture')
        .should('have.attr', 'data-active', 'true')
        .find('[data-testid="treatment-type-switch"]')
        .should('have.attr', 'aria-checked', 'true');
      filterButton('active').should('have.text', 'Active4');
      serverTypes().then((types) => {
        expect(types.find((type) => type.name === 'Acupuncture')?.isActive).to.equal(true);
      });
    });

    it("the empty state's button opens the add dialog", () => {
      // Only the API call: `**/treatment-types*` would also match the page's own URL and Next's
      // prefetch of it (`/en/treatment-types?_rsc=...`).
      cy.intercept('GET', '**/api/treatment-types*', { statusCode: 200, body: [] });
      cy.visit(PAGE_PATH);

      cy.get('[data-testid="treatment-types-empty"]')
        .should('be.visible')
        .and('contain.text', 'No treatment types here');
      cy.get('[data-testid="treatment-type-row"]').should('not.exist');

      cy.get('[data-testid="treatment-types-empty"]')
        .contains('button', 'Add treatment type')
        .click();

      dialog().should('be.visible').find('h2').should('have.text', 'Add treatment type');
    });

    it('Escape closes the add dialog and gives focus back to the add button', () => {
      visitPage();

      cy.get('[data-testid="treatment-types-add"]').click();
      dialog().should('be.visible');

      cy.press(Cypress.Keyboard.Keys.ESC);

      dialog().should('not.exist');
      cy.focused().should('have.attr', 'data-testid', 'treatment-types-add');
    });

    it("Escape closes the edit dialog and gives focus back to that row's Edit button", () => {
      visitPage();

      rowOf('Pain relief').find('[data-testid="treatment-type-edit"]').click();
      dialog().should('be.visible');
      cy.get('#tt-name').should('have.value', 'Pain relief');

      cy.press(Cypress.Keyboard.Keys.ESC);

      dialog().should('not.exist');
      cy.focused()
        .should('have.attr', 'data-testid', 'treatment-type-edit')
        .and('have.attr', 'aria-label', 'Edit – Pain relief');
    });
  });

  describe('on a phone (390px)', () => {
    beforeEach(() => {
      cy.viewport(PHONE.width, PHONE.height);
    });

    it('lists one row per type, and the add dialog is full screen with Save in its top bar', () => {
      visitPage();

      cy.get('[data-testid="treatment-types-table"]').should('not.exist');
      cy.get('[data-testid="treatment-type-row"]').first().should('be.visible');

      cy.get('[data-testid="treatment-types-add"]').click();

      dialog()
        .should('be.visible')
        .should(($dialog) => {
          const box = $dialog[0]?.getBoundingClientRect();
          expect(box, 'dialog box').to.not.equal(undefined);
          expect(box?.width ?? 0, 'dialog width').to.be.closeTo(PHONE.width, 1);
          expect(box?.height ?? 0, 'dialog height').to.be.closeTo(PHONE.height, 1);
        });
      dialog().find('footer').should('not.exist');
      dialog().contains('button', 'Cancel').should('not.exist');
      cy.get('[data-testid="treatment-type-save"]')
        .should('have.length', 1)
        .and('be.visible')
        .and('have.text', 'Save');
      cy.get('[data-testid="treatment-type-save"]').closest('header').should('exist');
    });
  });
});
