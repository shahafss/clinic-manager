import { daysFromNowIso, epochIso } from '@clinic/utils/date';

/**
 * The window of the patient's appointment history, evaluated once at module load so every
 * user of the history query shares one query key and one request.
 */
export const APPOINTMENT_HISTORY_FROM = epochIso();
export const APPOINTMENT_HISTORY_TO = daysFromNowIso(365);
