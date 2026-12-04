/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from '../support/constants';

/**
 * M6.1 Secure Medical Attachment Viewer (PHI compliance).
 *
 * Acceptance:
 * - the View button appears next to Download for inline-viewable MIMEs
 * - clicking View opens a modal containing an <iframe> whose src is a blob: URL
 * - the browser address bar never leaves /patients/<id>
 * - closing the modal removes the iframe AND calls URL.revokeObjectURL
 */

const EMAIL = `view+${Date.now()}@example.com`;

describe('M6.1 Secure Medical Attachment Viewer', () => {
  let patientId: string;

  beforeEach(() => {
    cy.resetDb();

    cy.request({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: 'Viewer Clinic',
        fullName: 'Viewer Practitioner',
        email: EMAIL,
        password: VALID_PASSWORD,
      },
    });
    cy.loginAs(EMAIL, VALID_PASSWORD);

    // Create a patient + attach a PDF via the same two-step flow the UI uses
    // so the AttachmentList has something to render. The actual PUT to MinIO
    // is skipped (matches the API E2E pattern) — only the metadata row matters
    // for the modal's "click View" path, because fetch(viewUrl) is stubbed.
    cy.window().then((win) => {
      const token = (win as unknown as Record<string, unknown>).__ACCESS_TOKEN__ as string;
      cy.request({
        method: 'POST',
        url: `${API_URL}/patients`,
        headers: { Authorization: `Bearer ${token}` },
        body: { fullName: 'PHI Patient', phone: '058-700-2000' },
      }).then((createRes) => {
        patientId = createRes.body.id as string;

        const fileName = 'report.pdf';
        cy.request({
          method: 'POST',
          url: `${API_URL}/patients/${patientId}/attachments/presign`,
          headers: { Authorization: `Bearer ${token}` },
          body: { fileName, mimeType: 'application/pdf', sizeBytes: 4096 },
        }).then((presignRes) => {
          cy.request({
            method: 'POST',
            url: `${API_URL}/patients/${patientId}/attachments/confirm`,
            headers: { Authorization: `Bearer ${token}` },
            body: {
              storageKey: presignRes.body.storageKey as string,
              fileName,
              mimeType: 'application/pdf',
              sizeBytes: 4096,
            },
          });
        });
      });
    });
  });

  function visitProfileWithRevokeSpy(): void {
    // Stub fetch BEFORE the page mounts so the modal's fetch(viewUrl) returns
    // a deterministic PDF Blob without hitting MinIO. We use a tiny PDF
    // signature so the bytes are at least PDF-shaped.
    cy.visit(`/patients/${patientId}`, {
      onBeforeLoad(win) {
        cy.spy(win.URL, 'revokeObjectURL').as('revokeSpy');

        const originalFetch = win.fetch.bind(win);
        cy.stub(win, 'fetch').callsFake((input, init) => {
          const url = typeof input === 'string' ? input : input.url;
          if (url.includes('X-Amz-Signature')) {
            const pdfBody = new Blob([Uint8Array.from([0x25, 0x50, 0x44, 0x46])], {
              type: 'application/pdf',
            });
            return Promise.resolve(new Response(pdfBody, { status: 200 }));
          }
          return originalFetch(input, init);
        });
      },
    });
  }

  it('opens the secure viewer modal, renders a blob: iframe, and revokes the URL on close', () => {
    visitProfileWithRevokeSpy();

    cy.location('pathname').should('eq', `/patients/${patientId}`);

    // The View button must appear for the seeded PDF attachment.
    cy.get('[data-cy="attachment-item"]', { timeout: 8_000 }).should('contain.text', 'report.pdf');
    cy.get('[data-cy="attachment-view"]').first().should('be.visible').click();

    // Modal opens with the iframe rendered AGAINST a blob: URL.
    // Native <dialog> has display:none when closed, so we check the DOM
    // existence + the `open` attribute rather than visibility (which depends
    // on the element being painted with non-none display).
    cy.get('[data-cy="attachment-viewer-modal"]', { timeout: 8_000 })
      .should('exist')
      .and('have.attr', 'open');
    cy.get('[data-cy="attachment-viewer-iframe"]', { timeout: 8_000 })
      .should('exist')
      .and(($iframe) => {
        const src = $iframe.attr('src') ?? '';
        expect(src.startsWith('blob:')).to.equal(true);
      });

    // Browser address bar must NOT have navigated to the storage host.
    cy.location('pathname').should('eq', `/patients/${patientId}`);

    // Close via the × button → modal unmounts → revokeObjectURL called.
    cy.get('[data-cy="attachment-viewer-close"]').click();
    cy.get('[data-cy="attachment-viewer-modal"]').should('not.exist');
    cy.get('[data-cy="attachment-viewer-iframe"]').should('not.exist');
    cy.get('@revokeSpy').should('have.been.called');
  });

  it('also closes on backdrop click and revokes the URL', () => {
    visitProfileWithRevokeSpy();

    cy.get('[data-cy="attachment-view"]', { timeout: 8_000 }).first().click();
    cy.get('[data-cy="attachment-viewer-modal"]', { timeout: 8_000 })
      .should('exist')
      .and('have.attr', 'open');

    // Wait for the file to load: the blob: URL (and so the revoke) only exists
    // once the iframe renders. Closing earlier aborts the fetch and leaves
    // nothing to revoke, which would make this test race the download.
    cy.get('[data-cy="attachment-viewer-iframe"]', { timeout: 8_000 })
      .should('have.attr', 'src')
      .and('match', /^blob:/);

    // Backdrop click: the native <dialog> fires a click event with target === the
    // dialog element itself (NOT the inner content). Our handler intercepts that
    // and calls dlg.close(), which dispatches the close event the modal listens
    // to. We click at corner (0,0) — guaranteed to land on the dialog rect, not
    // the inner content.
    cy.get('[data-cy="attachment-viewer-modal"]').click(0, 0, { force: true });
    cy.get('[data-cy="attachment-viewer-modal"]').should('not.exist');
    cy.get('@revokeSpy').should('have.been.called');
  });
});
