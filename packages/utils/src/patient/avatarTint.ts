export type AvatarTintIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const TINTS: readonly AvatarTintIndex[] = [1, 2, 3, 4, 5, 6, 7];

/** Stable avatar tint 1–7 from a patient id: (sum of UTF-16 code units mod 7) + 1; '' → 1. */
export function patientAvatarTint(patientId: string): AvatarTintIndex {
  const sum = Array.from({ length: patientId.length }, (_, i) => patientId.charCodeAt(i)).reduce(
    (acc, code) => acc + code,
    0,
  );
  return TINTS[sum % 7] ?? 1;
}
