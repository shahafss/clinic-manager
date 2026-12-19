/** 409 means the name is taken; any other failure (or no status) is a failed save. */
export function treatmentTypeSaveErrorKind(status: number | null): 'nameTaken' | 'saveFailed' {
  return status === 409 ? 'nameTaken' : 'saveFailed';
}
