# Data Model — Auth Extensions

## User (modified)
| Field | Change | Notes |
|---|---|---|
| `passwordHash` | `String` → `String?` | Nullable: Google-only users have no password. Guard password login on null. |
| `googleId` | **new** `String? @unique` | Google `sub`. Null for password-only users. |
| `passwordResetTokens` | **new** relation | `PasswordResetToken[]` |

Migration A: `ALTER passwordHash DROP NOT NULL` + `ADD googleId` (+ unique index). Existing rows keep their hash — safe.

## PasswordResetToken (new)
| Field | Type | Notes |
|---|---|---|
| `id` | `String @id @default(cuid())` | |
| `userId` | `String` | FK → User, `onDelete: Cascade` |
| `tokenHash` | `String @unique` | sha256 of raw token; raw never persisted |
| `expiresAt` | `DateTime` | now + `PASSWORD_RESET_TTL_MINUTES` (default 60) |
| `usedAt` | `DateTime?` | single-use marker |
| `createdAt` | `DateTime @default(now())` | |

Indexes: `@@index([userId])`, unique on `tokenHash`.
Migration B: create table.

**Live token predicate:** `usedAt IS NULL AND expiresAt >= now()`.
**On reset success:** set `usedAt = now()`, then revoke all user `RefreshToken`s.
