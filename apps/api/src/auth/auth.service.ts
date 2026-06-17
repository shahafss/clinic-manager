import { createHash, randomBytes } from 'node:crypto';

import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { PrismaService } from '../database/prisma.service';
import { MailerService } from '../mailer/mailer.service';

import type { auth } from '@clinic/shared';
import type { RefreshToken, User } from '@prisma/client';

const BCRYPT_COST = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

async function hashPassword(password: string): Promise<string> {
  const bcrypt = await import('bcrypt');
  return bcrypt.hash(password, BCRYPT_COST);
}

async function verifyPassword(password: string, hash: string | null): Promise<boolean> {
  if (!hash) return false;
  const bcrypt = await import('bcrypt');
  return bcrypt.compare(password, hash);
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export interface GoogleProfile {
  googleId: string;
  email: string;
  fullName: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly mailer: MailerService,
  ) {}

  async signup(
    dto: auth.SignupRequest,
  ): Promise<{ authSuccess: auth.AuthSuccess; refreshToken: string }> {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await hashPassword(dto.password);

    const { user } = await this.prisma.$transaction(async (tx) => {
      const clinic = await tx.clinic.create({
        data: {
          name: dto.clinicName,
          timezone: dto.timezone,
          locale: dto.locale,
          treatmentTypes: {
            create: [
              {
                name: 'General consultation',
                defaultDurationMin: 60,
                colorHex: '#3B82F6',
                defaultPriceCents: 30000,
              },
              {
                name: 'Cosmetic',
                defaultDurationMin: 45,
                colorHex: '#A855F7',
                defaultPriceCents: 50000,
              },
              {
                name: 'Pain relief',
                defaultDurationMin: 30,
                colorHex: '#22C55E',
                defaultPriceCents: 25000,
              },
            ],
          },
        },
      });
      const user = await tx.user.create({
        data: {
          email: dto.email,
          passwordHash,
          fullName: dto.fullName,
          clinicId: clinic.id,
        },
      });
      return { user };
    });

    const refreshToken = await this.issueRefreshToken(user.id);
    const authSuccess = this.buildAuthSuccess(user, user.clinicId);
    return { authSuccess, refreshToken };
  }

  async login(
    dto: auth.LoginRequest,
  ): Promise<{ authSuccess: auth.AuthSuccess; refreshToken: string }> {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const lockWindowStart = new Date(Date.now() - LOCKOUT_WINDOW_MS);
    if (user.lockedAt && user.lockedAt > lockWindowStart) {
      throw new UnauthorizedException('Account locked — try again in 15 minutes');
    }

    // Google-only accounts have no passwordHash — reject gracefully.
    const valid = await verifyPassword(dto.password, user.passwordHash);
    if (!valid) {
      const failedAttempts = user.failedLoginAttempts + 1;
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: failedAttempts,
          lockedAt: failedAttempts >= MAX_FAILED_ATTEMPTS ? new Date() : null,
        },
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedAt: null },
    });

    const refreshToken = await this.issueRefreshToken(user.id);
    const authSuccess = await this.buildAuthSuccess(user, user.clinicId);
    return { authSuccess, refreshToken };
  }

  async refresh(
    rawToken: string,
  ): Promise<{ authSuccess: auth.AuthSuccess; refreshToken: string }> {
    const tokenHash = hashToken(rawToken);
    const graceMs = Number(this.config.get('JWT_REFRESH_GRACE_SECONDS') ?? 15) * 1000;
    const ttlSeconds = Number(this.config.get('JWT_REFRESH_TTL_SECONDS') ?? 2592000);

    // Serialize concurrent refreshes of the SAME token with a row lock.
    const outcome = await this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<RefreshToken[]>`
        SELECT * FROM "RefreshToken" WHERE "tokenHash" = ${tokenHash} FOR UPDATE
      `;
      const stored = rows[0];
      if (!stored) return { kind: 'invalid' as const };

      const now = new Date();
      const revokedAt = stored.revokedAt === null ? null : new Date(stored.revokedAt);
      const isLive = revokedAt === null && new Date(stored.expiresAt) >= now;
      const isWithinRotationGrace =
        revokedAt !== null &&
        stored.replacedByHash !== null &&
        now.getTime() - revokedAt.getTime() <= graceMs;

      if (!isLive && !isWithinRotationGrace) {
        return { kind: 'reuse' as const, userId: stored.userId };
      }

      const user = await tx.user.findUniqueOrThrow({ where: { id: stored.userId } });

      const newRawToken = randomBytes(40).toString('hex');
      const newTokenHash = hashToken(newRawToken);
      if (isLive) {
        await tx.refreshToken.update({
          where: { id: stored.id },
          data: { revokedAt: now, replacedByHash: newTokenHash },
        });
      }
      await tx.refreshToken.create({
        data: {
          userId: stored.userId,
          tokenHash: newTokenHash,
          familyId: stored.familyId,
          expiresAt: new Date(Date.now() + ttlSeconds * 1000),
        },
      });

      const authSuccess = this.buildAuthSuccess(user, user.clinicId);
      return { kind: 'ok' as const, authSuccess, refreshToken: newRawToken };
    });

    if (outcome.kind === 'invalid') throw new UnauthorizedException('Invalid refresh token');

    if (outcome.kind === 'reuse') {
      await this.prisma.refreshToken.updateMany({
        where: { userId: outcome.userId },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    return { authSuccess: outcome.authSuccess, refreshToken: outcome.refreshToken };
  }

  async logout(rawToken: string): Promise<void> {
    if (!rawToken) return;
    const tokenHash = hashToken(rawToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async getMe(userId: string): Promise<auth.AuthSuccess['user']> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      clinicId: user.clinicId,
    };
  }

  // ─── Password reset ────────────────────────────────────────────────────────

  async requestPasswordReset(email: string): Promise<void> {
    const rawToken = await this.createPasswordResetToken(email);
    // Always return without error to prevent account enumeration.
    if (!rawToken) return;

    const webAppUrl = this.config.get<string>('WEB_APP_URL') ?? 'http://localhost:3000';
    const resetUrl = `${webAppUrl}/reset-password?token=${rawToken}`;

    await this.mailer.sendPasswordResetEmail(email, resetUrl);
  }

  /**
   * Mints a single-use, time-bounded password-reset token and returns the RAW
   * token (only its sha256 hash is persisted). Returns null when no user
   * matches — callers MUST stay enumeration-neutral. Also used by the
   * test-only `/test/issue-reset-token` seam to drive Cypress E2E.
   */
  async createPasswordResetToken(email: string): Promise<string | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return null;

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const ttlMinutes = Number(this.config.get('PASSWORD_RESET_TTL_MINUTES') ?? 60);
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

    await this.prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    return rawToken;
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const tokenHash = hashToken(token);
    const now = new Date();

    const record = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash } });

    if (!record || record.usedAt !== null || record.expiresAt < now) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await hashPassword(newPassword);

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: now },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash, failedLoginAttempts: 0, lockedAt: null },
      }),
      // Revoke all existing refresh tokens so old sessions are invalidated.
      this.prisma.refreshToken.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: now },
      }),
    ]);
  }

  // ─── Google OAuth ──────────────────────────────────────────────────────────

  async loginWithGoogle(profile: GoogleProfile): Promise<{ refreshToken: string }> {
    const { googleId, email, fullName } = profile;

    // 1. Match by googleId (returning Google user).
    const byGoogleId = await this.prisma.user.findUnique({ where: { googleId } });
    if (byGoogleId) {
      const refreshToken = await this.issueRefreshToken(byGoogleId.id);
      return { refreshToken };
    }

    // 2. Link by verified email (existing password account connecting Google).
    const byEmail = await this.prisma.user.findUnique({ where: { email } });
    if (byEmail) {
      await this.prisma.user.update({ where: { id: byEmail.id }, data: { googleId } });
      const refreshToken = await this.issueRefreshToken(byEmail.id);
      return { refreshToken };
    }

    // 3. New user — create Clinic + User in a transaction (mirrors signup).
    const { user } = await this.prisma.$transaction(async (tx) => {
      const clinic = await tx.clinic.create({
        data: {
          name: `${fullName}'s Clinic`,
          treatmentTypes: {
            create: [
              {
                name: 'General consultation',
                defaultDurationMin: 60,
                colorHex: '#3B82F6',
                defaultPriceCents: 30000,
              },
              {
                name: 'Cosmetic',
                defaultDurationMin: 45,
                colorHex: '#A855F7',
                defaultPriceCents: 50000,
              },
              {
                name: 'Pain relief',
                defaultDurationMin: 30,
                colorHex: '#22C55E',
                defaultPriceCents: 25000,
              },
            ],
          },
        },
      });
      const user = await tx.user.create({
        data: { email, googleId, fullName, clinicId: clinic.id, passwordHash: null },
      });
      return { user };
    });

    const refreshToken = await this.issueRefreshToken(user.id);
    return { refreshToken };
  }

  // ─── Private helpers ───────────────────────────────────────────────────────

  private async issueRefreshToken(userId: string, familyId?: string): Promise<string> {
    const token = randomBytes(40).toString('hex');
    const tokenHash = hashToken(token);
    const ttlSeconds = Number(this.config.get('JWT_REFRESH_TTL_SECONDS') ?? 2592000);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        familyId: familyId ?? randomBytes(16).toString('hex'),
        expiresAt: new Date(Date.now() + ttlSeconds * 1000),
      },
    });
    return token;
  }

  buildAuthSuccess(user: User, clinicId: string): auth.AuthSuccess {
    const ttlSeconds = Number(this.config.get('JWT_ACCESS_TTL_SECONDS') ?? 900);
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      clinicId,
      jti: randomBytes(8).toString('hex'),
    };
    const accessToken = this.jwt.sign(payload, { expiresIn: ttlSeconds });
    return {
      accessToken,
      expiresInSeconds: ttlSeconds,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        clinicId,
      },
    };
  }
}
