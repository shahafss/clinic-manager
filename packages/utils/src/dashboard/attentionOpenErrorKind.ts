/** 404 means the appointment is gone; any other failure (or no status) is a failed open. */
export function attentionOpenErrorKind(status: number | null): 'gone' | 'failed' {
  return status === 404 ? 'gone' : 'failed';
}
