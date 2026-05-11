/**
 * Seed script — local development convenience.
 *
 * M0 stub: nothing to seed (no models yet). Once M1 adds Clinic/User this
 * script will create a demo clinic, a practitioner, and default treatment
 * types so `pnpm dev` lands on a usable dashboard.
 */
async function main(): Promise<void> {
  // eslint-disable-next-line no-console
  console.warn('[seed] no models in M0 schema — nothing to seed yet.');
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
