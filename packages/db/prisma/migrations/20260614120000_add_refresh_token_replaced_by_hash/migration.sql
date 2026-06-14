-- Track rotation lineage so the refresh flow can apply a grace window to
-- just-rotated tokens (race-safe rotation) while still detecting genuine reuse.
ALTER TABLE "RefreshToken" ADD COLUMN "replacedByHash" TEXT;
