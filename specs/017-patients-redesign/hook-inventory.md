# 017 — Hook inventory (FR-041, SC-008)

## Before

Recorded 2026-12-10 during planning on `017-patients-redesign` at `1ea0eba`, before any 017 code change; T001 re-checks it at the commit Phase C starts from and records any difference here.

Scope: `apps/web/src/app/[locale]/(app)/patients/`, `apps/web/src/features/patients/`, `apps/web/src/features/soap-notes/`. Method: a scan of every `data-cy="…"` and `data-testid="…"` literal in those folders.

| Hook | File (under `apps/web/src/`) | Element role |
|---|---|---|
| `new-patient` | `app/[locale]/(app)/patients/PatientsPageClient.tsx` | "new patient" link in the list header |
| `patient-search` | `features/patients/components/PatientSearch/PatientSearch.tsx` | search input |
| `patient-row` | `features/patients/components/PatientTable/PatientTable.tsx` | row link |
| `patient-form-submit` | `features/patients/components/PatientForm/PatientForm.tsx` | new-patient Save (also in 016's `AppointmentNewPatientForm`, outside this scope) |
| `patient-profile` | `features/patients/components/PatientProfile/PatientProfile.tsx` | profile card (name + details) |
| `edit-patient` | same | Edit button |
| `delete-patient` | same | Delete button |
| `confirm-delete-patient` | same | delete banner Confirm |
| `save-patient-edit` | same | edit form Save |
| `documents-accordion-toggle` | `features/patients/components/DocumentsCard/DocumentsCard.tsx` | documents card collapse toggle |
| `attachment-input` | same | hidden file input |
| `attachment-select-btn` | same | drop zone "browse" button |
| `attachment-item` | same | file row |
| `attachment-view` | same | View |
| `attachment-download` | same | Download |
| `attachment-viewer-modal` | `features/patients/components/AttachmentViewerModal/AttachmentViewerModal.tsx` | viewer `<dialog>` |
| `attachment-viewer-close` | same | × button |
| `attachment-viewer-image` | same | `<img>` |
| `attachment-viewer-iframe` | same | `<iframe>` |
| `patient-appointment-history` (testid) | `features/patients/components/PatientAppointmentHistory/PatientAppointmentHistory.tsx` | history card |
| `appointment-history-row` (testid) | `features/patients/components/PatientAppointmentHistory/AppointmentRow.tsx` | row |
| `appointment-history-row-toggle` (testid) | same | row toggle |
| `edit-linked-soap-note` (testid) | same | row SOAP Edit |
| `add-soap-note` (testid) | same | row "add SOAP note" |
| `unlinked-notes-section` (testid) | `features/soap-notes/components/StandaloneNotesCard/StandaloneNotesCard.tsx` | clinical notes card |
| `add-unlinked-soap-note` (testid) | same | "new note" |
| `soap-note-item` (testid) | `features/soap-notes/components/SoapNoteItem/SoapNoteItem.tsx` | note (both the editing and the view branch) |
| `edit-soap-note` (testid) | same | note Edit |
| `soap-note-form` (testid) | `features/soap-notes/components/SoapNoteForm/SoapNoteForm.tsx` | form |
| `soap-subjective`, `soap-objective`, `soap-assessment`, `soap-plan` (testid) | same | the four textareas |
| `soap-error-subjective`, `soap-error-objective`, `soap-error-assessment`, `soap-error-plan` (testid) | same | field errors |
| `soap-save` (testid) | same | Save |

Ids used as hooks by Cypress (contracts §5.3): `#fullName`, `#phone`, `#email`, `#mainComplaint` (new-patient form); `#profile-mainComplaint` (edit form).

**T001 re-check (2026-12-10, Phase C start, `1ea0eba`)**: the scan finds the same 38 literals in the same files; no `data-cy={…}` / `data-testid={…}` expressions. No difference.

Total: 38 hook literals (counting each `soap-*` and `soap-error-*` separately), one of which (`documents-accordion-toggle`) is removed by FR-024.

## After

Recorded by T090 after the last implementation batch. Same scope plus the new components and `components/ui/{ActionMenu,ConfirmDialog,Badge}` where hooks are passed through.

**T090 (2026-12-10, after batch I)**. Method: a DOM check on the running app at 1440×900 and 390×844 (Hebrew). It covers the list, new patient and the record of a patient with 5 appointments, 3 notes and 2 documents. The menus, both confirmations, the viewer, the details edit form, the note form (with an empty Save, for the errors) and the appointment rows were opened. Nothing was saved or deleted. A code scan of the same scope plus the new components found the same hooks.

| Hook | 1440px | 390px | Element (same role as before) |
|---|---|---|---|
| `new-patient` | 1 | 1 | list heading row "מטופל חדש" |
| `patient-search` | 1 | 1 | search field |
| `patient-row` | 20 (one per row) | 20 | row link |
| `patient-form-submit` | 1 | 1 | new-patient Save |
| `patient-profile` | 1 | 1 | record wrapper |
| `edit-patient` | 1 (header button) | 1 (in "more", only while open) | Edit |
| `delete-patient` | 1 (in "more", only while open) | 1 (in "more") | Delete |
| `confirm-delete-patient` | 1 (dialog) | 1 | dialog Confirm |
| `save-patient-edit` | 1 (while editing) | 1 | edit Save |
| `attachment-input` | 1 | 1 | hidden file input |
| `attachment-select-btn` | 1 (drop area "בחרו קובץ") | 1 ("העלאת קובץ") | choose file |
| `attachment-item` | 1 per document | 1 per document | file row |
| `attachment-view`, `attachment-download` | 1 per document (icon buttons) | 1 each (in the document's "more", while open) | View, Download |
| `attachment-viewer-modal`, `attachment-viewer-close` | 1 (viewer open) | — | viewer parts |
| `attachment-viewer-image`, `attachment-viewer-iframe` | seen in the T066 walk with real uploads (png → image, pdf → iframe) | — | viewer content (the seed patient's files are missing from storage, so its viewer shows the error state) |
| `documents-accordion-toggle` | 0 | 0 | **removed** (FR-024), as planned |
| `patient-appointment-history` | 1 | 1 | appointments section |
| `appointment-history-row`, `appointment-history-row-toggle` | 1 per appointment | 1 per appointment | row, toggle |
| `add-soap-note`, `edit-linked-soap-note` | per expanded row (rows without / with a note) | same | row add / edit |
| `unlinked-notes-section` | 1 | 1 | notes section |
| `add-unlinked-soap-note` | 1 (hidden while the form is open) | 1 | "סיכום חדש" |
| `soap-note-item`, `edit-soap-note` | 1 per note | 1 per note | note, Edit |
| `soap-note-form`, `soap-subjective`/`-objective`/`-assessment`/`-plan`, `soap-error-*` (4), `soap-save` | 1 each (form open; errors after an empty Save) | same | note form parts |

New hooks (contracts §5.2), each seen once per element:
- `patient-list-count`: 1 at both widths.
- `patient-list-empty`: by code only (`PatientListEmpty.tsx:14`), because the clinic has patients.
- `patient-form-cancel`: 1 at both widths.
- `patient-more`, `patient-quick-note`, `patient-quick-appointment`, `patient-age`, `patient-next-appointment`, `patient-section-nav`: 1 each at both widths.
- `patient-section-link`: 6.
- `attachment-delete`: 1 per document; on phones, inside the document's "more".
- `attachment-more`: 1 per document, at 390px only.
- `confirm-delete-attachment`: 1 in the dialog.
- `coming-soon-badge`: 5 on the record.

Ids (contracts §5.3): `#fullName`, `#phone`, `#email`, `#mainComplaint` once each on the new-patient form at 390 and 1440px. The `#profile-*` ids were checked in the T066 walk.

Result: every "Before" hook except `documents-accordion-toggle` exists once, on an element with the same role, at 1440px and 390px (SC-008).
