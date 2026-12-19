/// <reference types="cypress" />

import {
  DASHBOARD_METRICS,
  interceptDashboard,
  signupAndLogin,
  type ActionItemMock,
  type AgendaItemMock,
} from '../support/dashboardHelpers';
import { createPatient, signupFreshClinic } from '../support/seedHelpers';

/**
 * The dashboard in Plum & Crimson (018): layout A, the "next appointment" label, the
 * "needs attention" tile with its two buttons, the revenue placeholder, the tab title and
 * the phone order.
 *
 * `signupAndLogin` resets the database, so each test starts clean. The six dashboard
 * requests are stubbed (`interceptDashboard`), and so is `GET /appointments/:id` where a test
 * opens an appointment. Texts are the Hebrew messages (`/he/dashboard`).
 *
 * Time: tests that depend on "now" freeze only `Date` (`cy.clock(now, ['Date'])`). Timers stay
 * real, so React Query retries, toasts and next-intl's minute tick behave as in production;
 * the frozen `Date` simply never moves. The page writes every time and date in Israel time
 * (next-intl's `timeZone` is `Asia/Jerusalem`), whatever zone the browser has. "Today" for the list and
 * the birthdays is the Israel day too; only the greeting, the "needs attention" wording (today,
 * tomorrow) and the activity tile's time-or-date choice follow the browser's own zone. So every instant here carries an explicit
 * +02:00 offset (December is Israel winter time), and the two "now" values are chosen so that the
 * greeting period and the calendar day are the same in Israel (UTC+2) and in UTC (CI's browser):
 * 11:00 Israel is 09:00 UTC (both morning) and 20:00 Israel is 18:00 UTC (both evening), on the
 * same date in both zones. The one exception, 00:30 on 2 December Israel (22:30 UTC on 1 December), is used only
 * where the test checks the date and never the greeting. The tests therefore hold in a browser in UTC
 * or in Israel.
 */

const DASHBOARD_PATH = '/he/dashboard';
const DESKTOP = { width: 1280, height: 900 };
const PHONE = { width: 390, height: 844 };

// A Tuesday in Israel; the stubbed rows are placed around these two "now" values.
const DAY = '2026-12-01';
const NEXT_DAY = '2026-12-02';
const PREVIOUS_DAY = '2026-11-30';

/** The instant at the given Israel wall-clock time on `day` (YYYY-MM-DD), in winter time (+02:00). */
function at(day: string, hour: number, minute = 0): Date {
  const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  return new Date(`${day}T${time}:00+02:00`);
}

const MORNING = at(DAY, 11);
const EVENING = at(DAY, 20);

function agendaItem(
  id: string,
  firstName: string,
  startsAt: Date,
  status: AgendaItemMock['status'],
): AgendaItemMock {
  return {
    id,
    startsAt: startsAt.toISOString(),
    endsAt: new Date(startsAt.getTime() + 45 * 60_000).toISOString(),
    status,
    patient: { id: `${id}-patient`, firstName, lastName: 'Agenda' },
    treatmentType: { name: 'Acupuncture', color: '#0c5a4b' },
  };
}

// 09:00 started, 13:00 cancelled (never "next"), 14:00 and 16:00 still to come.
const AGENDA: AgendaItemMock[] = [
  agendaItem('agenda-started', 'Started', at(DAY, 9), 'COMPLETED'),
  agendaItem('agenda-cancelled', 'Cancelled', at(DAY, 13), 'CANCELLED'),
  agendaItem('agenda-next', 'Upcoming', at(DAY, 14), 'CONFIRMED'),
  agendaItem('agenda-later', 'Later', at(DAY, 16), 'SCHEDULED'),
];
const AGENDA_ROW_COUNT = 3;

// Four source items; the tile shows three (a failed reminder is not a "needs attention" row).
const ATTENTION: ActionItemMock[] = [
  {
    type: 'unconfirmed_appointment',
    appointmentId: 'attention-today',
    startsAt: at(DAY, 14).toISOString(),
    patient: { id: 'attention-patient-1', fullName: 'Today Unconfirmed' },
  },
  {
    type: 'unconfirmed_appointment',
    appointmentId: 'attention-tomorrow',
    startsAt: at(NEXT_DAY, 10).toISOString(),
    patient: { id: 'attention-patient-2', fullName: 'Tomorrow Unconfirmed' },
  },
  {
    type: 'missing_soap_note',
    appointmentId: 'attention-summary',
    // Midday in Israel is 10:00 UTC: still 30 November in both zones.
    endedAt: at(PREVIOUS_DAY, 12).toISOString(),
    patient: { id: 'attention-patient-3', fullName: 'Missing Summary' },
  },
  {
    type: 'reminder_failed',
    appointmentId: 'attention-reminder',
    startsAt: at(DAY, 15).toISOString(),
    patient: { id: 'attention-patient-4', fullName: 'Reminder Failed' },
  },
];
const ATTENTION_ROW_COUNT = 3;

/** The titles each tile carries as its accessible name, in Hebrew. */
const TILE_TITLES: readonly { testId: string; title: string }[] = [
  { testId: 'agenda-tile', title: 'התורים של היום' },
  { testId: 'kpi-tile-treatments', title: 'טיפולים השבוע' },
  { testId: 'kpi-tile-activePatients', title: 'מטופלים' },
  { testId: 'treatment-mix-tile', title: 'תמהיל טיפולים' },
  { testId: 'action-items-tile', title: 'דורש תשומת לב' },
  { testId: 'followups-tile', title: 'מעקבים' },
  { testId: 'birthdays-tile', title: 'ימי הולדת' },
  { testId: 'activity-tile', title: 'פעילות אחרונה' },
  { testId: 'revenue-tile', title: 'הכנסה חודשית' },
];

const GONE_TOAST = 'התור הזה כבר לא קיים. הרשימה עודכנה.';

function tileRect($grid: JQuery<HTMLElement>, testId: string): DOMRect {
  const element = $grid.find(`[data-testid="${testId}"]`).get(0);
  expect(element, `${testId} is on the page`).to.not.equal(undefined);
  if (element === undefined) throw new Error(`${testId} is missing`);
  return element.getBoundingClientRect();
}

function appointmentBody(
  id: string,
  patientId: string,
  status: AgendaItemMock['status'],
): Record<string, unknown> {
  return {
    id,
    clinicId: 'clinic-stub',
    practitionerId: 'practitioner-stub',
    patientId,
    treatmentTypeId: 'treatment-type-stub',
    startsAt: at(DAY, 14).toISOString(),
    endsAt: at(DAY, 15).toISOString(),
    status,
    notes: null,
    recurrenceRuleId: null,
    createdAt: at(DAY, 8).toISOString(),
    updatedAt: at(DAY, 8).toISOString(),
  };
}

function openButtonOf(patientName: string): Cypress.Chainable<JQuery<HTMLElement>> {
  return cy
    .contains('[data-testid="attention-row"]', patientName)
    .find('[data-testid="attention-open"]');
}

describe('Dashboard redesign — layout, labels and "needs attention" (018)', () => {
  beforeEach(() => {
    signupAndLogin('dashboard-redesign');
  });

  describe('on a computer', () => {
    beforeEach(() => {
      cy.viewport(DESKTOP.width, DESKTOP.height);
    });

    it('shows every area of layout A, each tile named by its title', () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      cy.get('[data-testid="dashboard-page"]').should('be.visible');
      cy.get('[data-testid="dashboard-hero"]').should('be.visible');
      cy.get('[data-testid="qa-add-patient"]').should('be.visible');
      cy.get('[data-testid="qa-new-appointment"]').should('be.visible');
      TILE_TITLES.forEach(({ testId, title }) => {
        cy.get(`[data-testid="dashboard-grid"] [data-testid="${testId}"]`)
          .should('be.visible')
          .and('have.attr', 'aria-label', title);
      });
    });

    it('lays the tiles out in two columns of 2 : 1 with the last row below both', () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      cy.get('[data-testid="dashboard-grid"]').should(($grid) => {
        const agenda = tileRect($grid, 'agenda-tile');
        const attention = tileRect($grid, 'action-items-tile');
        const treatments = tileRect($grid, 'kpi-tile-treatments');
        const patients = tileRect($grid, 'kpi-tile-activePatients');
        const mix = tileRect($grid, 'treatment-mix-tile');
        const birthdays = tileRect($grid, 'birthdays-tile');
        const activity = tileRect($grid, 'activity-tile');
        const revenue = tileRect($grid, 'revenue-tile');

        // Row 1: today's appointments and needs attention start together; the wide one is twice as wide.
        expect(Math.abs(agenda.top - attention.top), 'row 1 tops').to.be.lessThan(2);
        expect(agenda.width / attention.width, 'column ratio').to.be.within(1.8, 2.2);
        // Hebrew reads from the right: the side column is the second one, at the left edge.
        expect(attention.left, 'side column is at the reading end').to.be.lessThan(agenda.left);

        // The two numbers sit side by side between the appointments and the treatment mix.
        expect(Math.abs(treatments.top - patients.top), 'number tiles share a row').to.be.lessThan(
          2,
        );
        expect(treatments.top, 'numbers under the appointments').to.be.at.least(agenda.bottom - 1);
        expect(mix.top, 'mix under the numbers').to.be.at.least(
          Math.max(treatments.bottom, patients.bottom) - 1,
        );

        // Row 2: recent activity under the wide column, revenue under the side column.
        expect(activity.top, 'activity under the wide stack').to.be.at.least(mix.bottom - 1);
        expect(revenue.top, 'revenue under the side stack').to.be.at.least(birthdays.bottom - 1);
        expect(Math.abs(activity.top - revenue.top), 'row 2 tops').to.be.lessThan(2);
        expect(Math.abs(activity.left - agenda.left), 'wide column edge').to.be.lessThan(2);
        expect(Math.abs(revenue.left - attention.left), 'side column edge').to.be.lessThan(2);
      });
    });

    it('revenue is a "coming soon" placeholder with no figure', () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      cy.get('[data-testid="revenue-tile"]')
        .should('be.visible')
        .and('contain.text', 'בקרוב')
        .and('contain.text', 'כאן יופיע סיכום ההכנסות');
      cy.get('[data-testid="revenue-tile"]').invoke('text').should('not.match', /\d/);
      cy.get('[data-testid="revenue-tile"]').should('not.contain.text', '₪');
    });

    it("greets by the time of day and counts today's appointments (not the cancelled one)", () => {
      cy.clock(MORNING, ['Date']);
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      cy.get('[data-testid="dashboard-hero"] h1').should('have.text', 'בוקר טוב, Dashboard');
      cy.get('[data-testid="dashboard-hero"]')
        .should('contain.text', `יש לך ${AGENDA_ROW_COUNT} תורים היום`)
        .and('contain.text', 'דצמבר');
    });

    it('asks for and shows the Israel day just after midnight, while UTC is still the day before', () => {
      cy.clock(at(NEXT_DAY, 0, 30), ['Date']);
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      cy.wait('@agenda').its('request.url').should('include', 'date=2026-12-02');
      cy.get('[data-testid="dashboard-hero"]').should('contain.text', '2 בדצמבר');
    });

    it('marks "התור הבא" on the first appointment that has not started, and on no other row', () => {
      cy.clock(MORNING, ['Date']);
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      cy.get('[data-testid="agenda-row"]').should('have.length', AGENDA_ROW_COUNT);
      cy.get('[data-testid="agenda-tile"]').should('not.contain.text', 'Cancelled');
      cy.get('[data-testid="agenda-row"][data-next="true"]')
        .should('have.length', 1)
        .and('contain.text', 'Upcoming')
        .and('contain.text', '14:00')
        .and('contain.text', 'התור הבא');
      cy.get('[data-testid="agenda-row"]').filter(':contains("התור הבא")').should('have.length', 1);
      cy.get('[data-testid="agenda-row"]')
        .not('[data-next="true"]')
        .should('have.length', AGENDA_ROW_COUNT - 1)
        .each(($row) => {
          cy.wrap($row).should('not.contain.text', 'התור הבא');
        });
    });

    it('marks no row "התור הבא" once every appointment has started', () => {
      cy.clock(EVENING, ['Date']);
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      cy.get('[data-testid="agenda-row"]').should('have.length', AGENDA_ROW_COUNT);
      cy.get('[data-testid="agenda-row"][data-next]').should('not.exist');
      cy.get('[data-testid="agenda-tile"]').should('not.contain.text', 'התור הבא');
      cy.get('[data-testid="dashboard-hero"] h1').should('have.text', 'ערב טוב, Dashboard');
    });

    it('counts the "needs attention" rows, words each by its day, and gives each kind its button', () => {
      cy.clock(MORNING, ['Date']);
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      cy.get('[data-testid="attention-row"]').should('have.length', ATTENTION_ROW_COUNT);
      cy.get('[data-testid="attention-row"]').should('not.contain.text', 'Reminder Failed');
      // The count badge follows the title and equals the rows.
      cy.get('[data-testid="action-items-tile"] h2')
        .next()
        .should('have.text', String(ATTENTION_ROW_COUNT));

      cy.contains('[data-testid="attention-row"]', 'Today Unconfirmed')
        .should('contain.text', 'היום')
        .and('contain.text', '14:00')
        .and('contain.text', 'לא אושר');
      cy.contains('[data-testid="attention-row"]', 'Tomorrow Unconfirmed')
        .should('contain.text', 'מחר')
        .and('contain.text', '10:00');
      // The visit ended on 30 November: the line names that date (the day and the short month).
      cy.contains('[data-testid="attention-row"]', 'Missing Summary')
        .should('contain.text', 'אין סיכום לטיפול')
        .invoke('text')
        .should('match', /30.*נוב/);

      cy.get('[data-testid="attention-row"][data-kind="unconfirmed_appointment"]').should(
        'have.length',
        2,
      );
      cy.get('[data-testid="attention-open"]').should('have.length', 2).and('contain.text', 'פתח');
      cy.get('[data-testid="attention-row"][data-kind="missing_soap_note"]').should(
        'have.length',
        1,
      );
      cy.get('[data-testid="attention-add-summary"]')
        .should('have.length', 1)
        .and('contain.text', 'הוסף סיכום');
    });

    it('shows no count badge when nothing needs attention', () => {
      interceptDashboard({ agendaItems: AGENDA });
      cy.visit(DASHBOARD_PATH);

      cy.get('[data-testid="action-items-empty"]').should('be.visible');
      cy.get('[data-testid="action-items-tile"] h2').siblings().should('not.exist');
    });

    it('"פתח" loads the appointment and opens its details dialog', () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.intercept('GET', '**/appointments/attention-today', {
        statusCode: 200,
        body: appointmentBody('attention-today', 'attention-patient-1', 'SCHEDULED'),
      }).as('loadAppointment');
      cy.visit(DASHBOARD_PATH);

      openButtonOf('Today Unconfirmed').click();

      cy.wait('@loadAppointment');
      cy.get('[data-cy="appointment-details-modal"]')
        .should('be.visible')
        .and('contain.text', 'Today Unconfirmed');
      cy.get('[data-testid="toast"]').should('not.exist');
    });

    it('"פתח" on an appointment that no longer exists (404) shows the toast and refreshes the list', () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.intercept('GET', '**/appointments/attention-today', {
        statusCode: 404,
        body: { message: 'Appointment not found' },
      }).as('loadAppointment');
      cy.visit(DASHBOARD_PATH);
      cy.wait('@actionItems');

      openButtonOf('Today Unconfirmed').click();

      cy.wait('@loadAppointment');
      cy.get('[data-testid="toast"]').should('contain.text', GONE_TOAST);
      cy.get('[data-cy="appointment-details-modal"]').should('not.exist');
      cy.get('@actionItems.all').should('have.length.at.least', 2);
    });

    it('"פתח" on an appointment that was cancelled shows the same toast, with no dialog', () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.intercept('GET', '**/appointments/attention-today', {
        statusCode: 200,
        body: appointmentBody('attention-today', 'attention-patient-1', 'CANCELLED'),
      }).as('loadAppointment');
      cy.visit(DASHBOARD_PATH);
      cy.wait('@actionItems');

      openButtonOf('Today Unconfirmed').click();

      cy.wait('@loadAppointment');
      cy.get('[data-testid="toast"]').should('contain.text', GONE_TOAST);
      cy.get('[data-cy="appointment-details-modal"]').should('not.exist');
      cy.get('@actionItems.all').should('have.length.at.least', 2);
    });

    it('"הוסף סיכום" points at the appointments section of that patient\'s page and lands there', () => {
      signupFreshClinic('dashboard-summary').then((session) => {
        createPatient(session.accessToken, 'Landing Patient', '054-100-2030').then((patientId) => {
          interceptDashboard({
            agendaItems: AGENDA,
            actionItems: [
              {
                type: 'missing_soap_note',
                appointmentId: 'landing-appointment',
                endedAt: at(PREVIOUS_DAY, 12).toISOString(),
                patient: { id: patientId, fullName: 'Landing Patient' },
              },
            ],
          });
          cy.visit(DASHBOARD_PATH);

          cy.get('[data-testid="attention-add-summary"]')
            .should('have.attr', 'href')
            .and('match', new RegExp(`/patients/${patientId}#patient-section-appointments$`));
          cy.get('[data-testid="attention-add-summary"]').click();

          cy.location('pathname').should('include', `/patients/${patientId}`);
          cy.location('hash').should('eq', '#patient-section-appointments');
          cy.get('[data-cy="patient-profile"]').should('contain.text', 'Landing Patient');
          // The jump marks its section as the current one in the side menu and brings it into view.
          cy.get('[data-cy="patient-section-link"][data-section="appointments"]').should(
            'have.attr',
            'aria-current',
            'location',
          );
          cy.get('#patient-section-appointments').should(($section) => {
            const box = $section[0]?.getBoundingClientRect();
            expect(box, 'appointments section box').to.not.equal(undefined);
            expect(
              box?.top ?? Number.POSITIVE_INFINITY,
              'top is inside the viewport',
            ).to.be.lessThan(DESKTOP.height);
            expect(
              box?.bottom ?? Number.NEGATIVE_INFINITY,
              'bottom is below the top',
            ).to.be.greaterThan(0);
          });
        });
      });
    });

    it('the treatment mix lists each type with its count', () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.intercept('GET', '**/dashboard/metrics*', {
        statusCode: 200,
        body: {
          ...DASHBOARD_METRICS,
          treatmentMix: [
            { name: 'Acupuncture', color: '#0c5a4b', count: 7 },
            { name: 'Massage', color: '#8a3319', count: 3 },
          ],
        },
      }).as('mixMetrics');
      cy.visit(DASHBOARD_PATH);

      // The bar is decorative (aria-hidden, no hook): the legend is what carries the numbers.
      cy.get('[data-testid="treatment-mix-tile"] li').should('have.length', 2);
      cy.get('[data-testid="treatment-mix-tile"] li')
        .eq(0)
        .should('contain.text', 'Acupuncture')
        .and('contain.text', '7');
      cy.get('[data-testid="treatment-mix-tile"] li')
        .eq(1)
        .should('contain.text', 'Massage')
        .and('contain.text', '3');
      cy.get('[data-testid="treatment-mix-tile"]').should('not.contain.text', 'אין טיפולים החודש');
    });

    it('writes a figure of 1,000 or more with a thousands separator in a number tile', () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.intercept('GET', '**/dashboard/metrics*', {
        statusCode: 200,
        body: { ...DASHBOARD_METRICS, activePatients: 1234 },
      }).as('bigMetrics');
      cy.visit(DASHBOARD_PATH);

      cy.get('[data-testid="kpi-tile-activePatients"]').should('contain.text', '1,234');
    });

    it('names each "needs attention" button by its word and the patient', () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      openButtonOf('Today Unconfirmed').should(
        'have.attr',
        'aria-label',
        'פתח – Today Unconfirmed',
      );
      cy.contains('[data-testid="attention-row"]', 'Missing Summary')
        .find('[data-testid="attention-add-summary"]')
        .should('have.attr', 'aria-label', 'הוסף סיכום – Missing Summary');
    });

    it('the tab title is in Hebrew', () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      cy.title().should('match', /^לוח בקרה · .+/);
      cy.title().should('not.contain', 'Dashboard');
    });
  });

  describe('on a phone (390px)', () => {
    beforeEach(() => {
      cy.viewport(PHONE.width, PHONE.height);
    });

    it("stacks the tiles in one column with needs attention right after today's appointments", () => {
      interceptDashboard({ agendaItems: AGENDA, actionItems: ATTENTION });
      cy.visit(DASHBOARD_PATH);

      const columnOrder = [
        'agenda-tile',
        'action-items-tile',
        'kpi-tile-treatments',
        'treatment-mix-tile',
        'followups-tile',
        'birthdays-tile',
        'activity-tile',
        'revenue-tile',
      ] as const;
      // Every tile but the two numbers fills the column; those two share a row.
      const fullWidthTiles = columnOrder.filter((testId) => testId !== 'kpi-tile-treatments');

      cy.get('[data-testid="dashboard-grid"]').should(($grid) => {
        const rects = columnOrder.map((testId) => tileRect($grid, testId));
        rects.slice(1).forEach((rect, index) => {
          const previous = rects[index];
          expect(previous, 'previous tile').to.not.equal(undefined);
          expect(
            rect.top,
            `${columnOrder[index + 1]} is below ${columnOrder[index]}`,
          ).to.be.at.least((previous?.bottom ?? Number.POSITIVE_INFINITY) - 1);
        });

        const agendaLeft = tileRect($grid, 'agenda-tile').left;
        fullWidthTiles.forEach((testId) => {
          expect(
            Math.abs(tileRect($grid, testId).left - agendaLeft),
            `${testId} in one column`,
          ).to.be.lessThan(2);
        });

        const treatments = tileRect($grid, 'kpi-tile-treatments');
        const patients = tileRect($grid, 'kpi-tile-activePatients');
        expect(Math.abs(treatments.top - patients.top), 'number tiles share a row').to.be.lessThan(
          2,
        );
        expect(tileRect($grid, 'treatment-mix-tile').top, 'mix below both numbers').to.be.at.least(
          Math.max(treatments.bottom, patients.bottom) - 1,
        );
      });
    });
  });
});
