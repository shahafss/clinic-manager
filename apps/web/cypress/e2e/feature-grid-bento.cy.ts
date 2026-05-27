/// <reference types="cypress" />

export {};

/**
 * T219 — FeatureGrid bento — six cards, first wide, FadeInOnScroll
 * applies, hover lift.
 */
describe('M7.5 FeatureGrid bento', () => {
  beforeEach(() => {
    cy.viewport(1280, 1200);
    cy.visit('/en');
  });

  it('renders six feature cards in the grid', () => {
    cy.get('[data-testid="feature-grid"]').should('be.visible');
    cy.get('[data-testid="feature-card"]').should('have.length', 6);
  });

  it('first card spans two columns at desktop (≥ 1024 px)', () => {
    cy.get('[data-testid="feature-card"]')
      .first()
      .then(($card) => {
        const computed = getComputedStyle($card[0]!);
        const gridColumn = computed.gridColumn || computed.gridColumnStart;
        // Either `span 2` or `1 / 3` shape — both mean "spans 2 columns".
        expect(gridColumn, `first card gridColumn=${gridColumn}`).to.match(/span 2|1 ?\/ ?3/);
      });
  });

  it('each card receives the FadeInOnScroll inView class after scrolling into view', () => {
    cy.get('[data-testid="feature-grid"]').scrollIntoView({ duration: 400 });
    cy.wait(500); // allow the IntersectionObserver to fire + transition to start
    cy.get('[data-testid="feature-card"]').each(($card) => {
      // The FadeInOnScroll wrapper is the parent of each FeatureCard.
      const wrapper = $card[0]!.parentElement;
      expect(wrapper, 'feature card has a wrapping FadeInOnScroll element').to.exist;
      expect(
        wrapper!.className,
        `wrapper class includes inView token: ${wrapper!.className}`,
      ).to.match(/inView/);
    });
  });

  it('hovering a card applies the lift transform', () => {
    cy.get('[data-testid="feature-grid"]').scrollIntoView();
    cy.get('[data-testid="feature-card"]')
      .first()
      .trigger('mouseover')
      .should(($card) => {
        const transform = getComputedStyle($card[0]!).transform;
        // matrix(1, 0, 0, 1, 0, -4) or matrix3d(...) — both encode translateY negative.
        expect(transform, `transform=${transform}`).to.not.equal('none');
      });
  });
});
