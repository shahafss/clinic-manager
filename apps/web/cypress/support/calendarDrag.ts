/// <reference types="cypress" />

/**
 * Mouse-driven drag of a FullCalendar event.
 *
 * FullCalendar starts a drag on `mousedown` over the event and follows `mousemove` and
 * `mouseup` on the document, so the gesture is replayed with synthetic mouse events. This is
 * the one gesture Cypress cannot drive natively; specs that use it also assert the same move
 * through the API (see research R16), so a failing drag is easy to tell from a failing feature.
 */

interface Point {
  x: number;
  y: number;
}

const MOVE_STEPS = 6;

function centreOf(element: Element): Point {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

interface PageScroll {
  x: number;
  y: number;
}

function mouseProps(
  point: Point,
  scroll: PageScroll,
): {
  clientX: number;
  clientY: number;
  pageX: number;
  pageY: number;
} {
  return {
    clientX: point.x,
    clientY: point.y,
    pageX: point.x + scroll.x,
    pageY: point.y + scroll.y,
  };
}

function dragFromTo(sourceSelector: string, resolveEnd: (start: Point) => Point): void {
  // Offset toward the centre of the scroller: a plain scrollIntoView() would line the source
  // up with the scroller's top edge, inside FullCalendar's 50px auto-scroll zone.
  cy.get(sourceSelector)
    .first()
    .scrollIntoView({ offset: { top: -150, left: 0 } });
  cy.window().then((win) => {
    const scroll: PageScroll = { x: win.scrollX, y: win.scrollY };
    cy.get(sourceSelector)
      .first()
      .then(($source) => {
        const source = $source.get(0);
        if (!source) throw new Error(`drag source not found: ${sourceSelector}`);
        const start = centreOf(source);
        const end = resolveEnd(start);

        cy.wrap($source).trigger('mousedown', {
          button: 0,
          force: true,
          ...mouseProps(start, scroll),
        });
        for (let step = 1; step <= MOVE_STEPS; step += 1) {
          const ratio = step / MOVE_STEPS;
          cy.get('body').trigger('mousemove', {
            force: true,
            ...mouseProps(
              {
                x: start.x + (end.x - start.x) * ratio,
                y: start.y + (end.y - start.y) * ratio,
              },
              scroll,
            ),
          });
        }
        cy.get('body').trigger('mouseup', { button: 0, force: true, ...mouseProps(end, scroll) });
      });
  });
}

/** Drags the first element matching `sourceSelector` by an offset in CSS pixels. */
export function dragCalendarEventBy(sourceSelector: string, dx: number, dy: number): void {
  dragFromTo(sourceSelector, (start) => ({ x: start.x + dx, y: start.y + dy }));
}

/** Drags the first element matching `sourceSelector` onto the centre of the target element. */
export function dragCalendarEventTo(sourceSelector: string, targetSelector: string): void {
  cy.get(targetSelector).first().scrollIntoView();
  cy.get(targetSelector)
    .first()
    .then(($target) => {
      const target = $target.get(0);
      if (!target) throw new Error(`drop target not found: ${targetSelector}`);
      dragFromTo(sourceSelector, () => centreOf(target));
    });
}
