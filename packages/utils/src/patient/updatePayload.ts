export interface PatientEditValues {
  readonly fullName: string;
  readonly phone: string;
  readonly email: string;
  readonly dateOfBirth: string;
  readonly mainComplaint: string;
  readonly notes: string;
}

/** Copies every field; drops dateOfBirth and email when empty. */
export function patientUpdatePayload(values: PatientEditValues): {
  fullName: string;
  phone: string;
  email?: string;
  dateOfBirth?: string;
  mainComplaint: string;
  notes: string;
} {
  const { email, dateOfBirth, ...rest } = values;
  return {
    ...rest,
    ...(dateOfBirth ? { dateOfBirth } : {}),
    ...(email ? { email } : {}),
  };
}
