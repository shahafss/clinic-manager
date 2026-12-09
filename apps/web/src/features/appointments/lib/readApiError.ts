import { ApiError } from '@/lib/api-client';

/** Turns an unknown thrown value into the HTTP status and server message, when it has them. */
export function readApiError(error: unknown): { status: number | null; message: string | null } {
  if (!(error instanceof ApiError)) return { status: null, message: null };
  const { body } = error;
  const message =
    typeof body === 'object' &&
    body !== null &&
    'message' in body &&
    typeof body.message === 'string'
      ? body.message
      : null;
  return { status: error.status, message };
}
