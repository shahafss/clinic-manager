export type HeaderSet = 'guest' | 'app' | 'shared';

export interface PickHeaderSetInput {
  /** The page is the homepage or an auth page (`isGuestOnlyPath`). */
  readonly isGuestOnly: boolean;
  /** The page is one of the signed-in app routes (`isAppRoute`). */
  readonly isAppRoute: boolean;
  /** The session query has not settled yet (also the state right after sign-out). */
  readonly isPending: boolean;
  /** The session query returned a user. */
  readonly hasUser: boolean;
}

/**
 * Which header item set to draw. The header never shows one set and then the
 * other:
 * - guest-only page: the guest set, whatever else is true;
 * - a user: the signed-in set;
 * - session still pending: the shared items (wordmark only);
 * - no user on an app route: the shared items (the middleware serves app routes
 *   only to a session-cookie holder, so this is a momentary mismatch or a
 *   redirect to sign-in under way; the guest set must not show);
 * - otherwise: the guest set.
 */
export function pickHeaderSet({
  isGuestOnly,
  isAppRoute,
  isPending,
  hasUser,
}: PickHeaderSetInput): HeaderSet {
  if (isGuestOnly) return 'guest';
  if (hasUser) return 'app';
  if (isPending) return 'shared';
  if (isAppRoute) return 'shared';
  return 'guest';
}
