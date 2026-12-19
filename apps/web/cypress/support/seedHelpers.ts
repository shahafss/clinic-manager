/// <reference types="cypress" />

import { API_URL, VALID_PASSWORD } from './constants';

/**
 * API seeding helpers for specs that need real data (patients, appointments,
 * SOAP notes). The calendar renders in the browser's local timezone
 * (`timeZone="local"`), so appointment times are built from local dates —
 * that keeps them inside the visible week whatever TZ the runner uses.
 */

export interface SeededClinic {
  email: string;
  accessToken: string;
}

interface IdBody {
  id: string;
}

interface AuthBody {
  accessToken: string;
}

function authHeaders(accessToken: string): Record<string, string> {
  return { Authorization: `Bearer ${accessToken}` };
}

/** Resets the DB, signs up a fresh practitioner, and logs in. Yields the session. */
export function signupFreshClinic(
  prefix: string,
  locale: 'en-US' | 'he-IL' = 'en-US',
): Cypress.Chainable<SeededClinic> {
  cy.resetDb();
  const email = `${prefix}+${Date.now()}@example.com`;

  return cy
    .request<AuthBody>({
      method: 'POST',
      url: `${API_URL}/auth/signup`,
      body: {
        clinicName: `${prefix} clinic`,
        fullName: `${prefix} practitioner`,
        email,
        password: VALID_PASSWORD,
        timezone: 'Asia/Jerusalem',
        locale,
      },
    })
    .then((res) => {
      cy.loginAs(email, VALID_PASSWORD);
      return cy.wrap<SeededClinic>({ email, accessToken: res.body.accessToken });
    });
}

export function createPatient(
  accessToken: string,
  fullName: string,
  phone: string,
): Cypress.Chainable<string> {
  return cy
    .request<IdBody>({
      method: 'POST',
      url: `${API_URL}/patients`,
      headers: authHeaders(accessToken),
      body: { fullName, phone },
    })
    .then((res) => res.body.id);
}

export interface TreatmentTypeRef {
  id: string;
  name: string;
}

/** Signup seeds default treatment types; this yields the first one. */
export function firstTreatmentType(accessToken: string): Cypress.Chainable<TreatmentTypeRef> {
  return cy
    .request<TreatmentTypeRef[]>({
      method: 'GET',
      url: `${API_URL}/treatment-types`,
      headers: authHeaders(accessToken),
    })
    .then((res) => {
      const first = res.body[0];
      if (!first) throw new Error('signup did not seed any treatment types');
      return { id: first.id, name: first.name };
    });
}

export interface TreatmentTypeSeed {
  name: string;
  defaultDurationMin: number;
  colorHex: string;
  defaultPriceCents: number | null;
  /** Created active; `false` switches it off right after creating it. */
  isActive?: boolean;
}

/** Creates a treatment type through the API (and switches it off when `isActive` is false). */
export function createTreatmentType(
  accessToken: string,
  seed: TreatmentTypeSeed,
): Cypress.Chainable<string> {
  const { isActive = true, ...body } = seed;
  return cy
    .request<IdBody>({
      method: 'POST',
      url: `${API_URL}/treatment-types`,
      headers: authHeaders(accessToken),
      body,
    })
    .then((res) => {
      const id = res.body.id;
      if (isActive) return cy.wrap(id);
      return cy
        .request({
          method: 'PATCH',
          url: `${API_URL}/treatment-types/${id}`,
          headers: authHeaders(accessToken),
          body: { isActive: false },
        })
        .then(() => id);
    });
}

export interface AppointmentSeed {
  patientId: string;
  treatmentTypeId: string;
  startsAt: Date;
  durationMin?: number;
}

export function createAppointment(
  accessToken: string,
  seed: AppointmentSeed,
): Cypress.Chainable<string> {
  return cy
    .request<IdBody>({
      method: 'POST',
      url: `${API_URL}/appointments`,
      headers: authHeaders(accessToken),
      body: {
        patientId: seed.patientId,
        treatmentTypeId: seed.treatmentTypeId,
        startsAt: seed.startsAt.toISOString(),
        durationMin: seed.durationMin ?? 60,
      },
    })
    .then((res) => res.body.id);
}

export function setAppointmentStatus(
  accessToken: string,
  appointmentId: string,
  status: 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW',
): Cypress.Chainable<Cypress.Response<unknown>> {
  return cy.request({
    method: 'POST',
    url: `${API_URL}/appointments/${appointmentId}/status`,
    headers: authHeaders(accessToken),
    body: { status },
  });
}

export interface AppointmentMoveResult {
  status: number;
  message: string | null;
}

/** PATCHes an appointment's start (the call a calendar drop makes); never fails on a 4xx. */
export function moveAppointment(
  accessToken: string,
  appointmentId: string,
  startsAt: Date,
): Cypress.Chainable<AppointmentMoveResult> {
  return cy
    .request<{ message?: unknown }>({
      method: 'PATCH',
      url: `${API_URL}/appointments/${appointmentId}`,
      headers: authHeaders(accessToken),
      body: { startsAt: startsAt.toISOString() },
      failOnStatusCode: false,
    })
    .then((res) => ({
      status: res.status,
      message: typeof res.body.message === 'string' ? res.body.message : null,
    }));
}

/** The ids of the appointments in a window, to prove a refused save left nothing behind. */
export function listAppointmentIds(
  accessToken: string,
  from: Date,
  to: Date,
): Cypress.Chainable<string[]> {
  return cy
    .request<IdBody[]>({
      method: 'GET',
      url: `${API_URL}/appointments`,
      qs: { from: from.toISOString(), to: to.toISOString() },
      headers: authHeaders(accessToken),
    })
    .then((res) => res.body.map((appointment) => appointment.id));
}

function hasStartsAt(value: unknown): value is { startsAt: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'startsAt' in value &&
    typeof value.startsAt === 'string'
  );
}

/** The start time the server stored for an appointment. */
export function getAppointmentStartsAt(
  accessToken: string,
  appointmentId: string,
): Cypress.Chainable<Date> {
  return cy
    .request<unknown>({
      method: 'GET',
      url: `${API_URL}/appointments/${appointmentId}`,
      headers: authHeaders(accessToken),
    })
    .then((res) => {
      if (!hasStartsAt(res.body)) throw new Error('the appointment carried no startsAt');
      return new Date(res.body.startsAt);
    });
}

export interface SoapNoteSeed {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  appointmentId?: string;
}

export function createSoapNote(
  accessToken: string,
  patientId: string,
  note: SoapNoteSeed,
): Cypress.Chainable<string> {
  return cy
    .request<IdBody>({
      method: 'POST',
      url: `${API_URL}/patients/${patientId}/soap-notes`,
      headers: authHeaders(accessToken),
      body: note,
    })
    .then((res) => res.body.id);
}

/** Today at the given local wall-clock time. */
export function todayAt(hour: number, minute = 0): Date {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date;
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** Formats a Date as the value of an `<input type="date">` (local date, `YYYY-MM-DD`). */
export function toDateInputValue(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Formats a Date as the value of an `<input type="time">` (local time, `HH:mm`). */
export function toTimeInputValue(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** The given date shifted by whole local days (daylight-saving safe), keeping the wall-clock time. */
export function addLocalDays(date: Date, days: number): Date {
  const shifted = new Date(date);
  shifted.setDate(shifted.getDate() + days);
  return shifted;
}

export interface AttachmentSeed {
  fileName: string;
  mimeType: 'application/pdf';
  sizeBytes: number;
}

interface PresignBody {
  storageKey: string;
}

/**
 * Registers a document through the same presign + confirm calls the UI makes. The upload
 * to storage is skipped: only the metadata row matters to the list, delete and viewer.
 */
export function createAttachment(
  accessToken: string,
  patientId: string,
  seed: AttachmentSeed,
): Cypress.Chainable<string> {
  return cy
    .request<PresignBody>({
      method: 'POST',
      url: `${API_URL}/patients/${patientId}/attachments/presign`,
      headers: authHeaders(accessToken),
      body: seed,
    })
    .then((presignRes) =>
      cy.request<IdBody>({
        method: 'POST',
        url: `${API_URL}/patients/${patientId}/attachments/confirm`,
        headers: authHeaders(accessToken),
        body: { ...seed, storageKey: presignRes.body.storageKey },
      }),
    )
    .then((confirmRes) => confirmRes.body.id);
}
