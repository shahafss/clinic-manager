/** The sections of the patient page, in menu order (data only). */
export const PATIENT_SECTIONS = [
  { id: 'summary', navKey: 'record.nav.summary', soon: false },
  { id: 'appointments', navKey: 'record.nav.appointments', soon: false },
  { id: 'notes', navKey: 'record.nav.notes', soon: false },
  { id: 'herbs', navKey: 'record.nav.herbs', soon: true },
  { id: 'documents', navKey: 'record.nav.documents', soon: false },
  { id: 'receipts', navKey: 'record.nav.receipts', soon: true },
] as const;

export type PatientSectionId = (typeof PATIENT_SECTIONS)[number]['id'];

const SECTION_DOM_IDS: Record<PatientSectionId, string> = {
  summary: 'patient-section-summary',
  appointments: 'patient-section-appointments',
  notes: 'patient-section-notes',
  herbs: 'patient-section-herbs',
  documents: 'patient-section-documents',
  receipts: 'patient-section-receipts',
};

export function patientSectionDomId(id: PatientSectionId): string {
  return SECTION_DOM_IDS[id];
}

/** DOM ids of the clinical "coming soon" sections (not menu entries). */
export const PATIENT_POINTS_DOM_ID = 'patient-section-points';
export const PATIENT_DIAGNOSIS_DOM_ID = 'patient-section-diagnosis';
export const PATIENT_SERIES_DOM_ID = 'patient-section-series';
