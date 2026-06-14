import { createHash, randomBytes } from 'node:crypto';

import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { PrismaService } from '../database/prisma.service';

import type { auth } from '@clinic/shared';
import type { User } from '@prisma/client';

const BCRYPT_COST = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

async function hashPassword(password: string): Promise<string> {
  const bcrypt = await import('bcrypt');
  return bcrypt.hash(password, BCRYPT_COST);
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const bcrypt = await import('bcrypt');
  return bcrypt.compare(password, hash);
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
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

    // On successful login always reset the counter and clear any expired lock.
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
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });

    if (!stored) throw new UnauthorizedException('Invalid refresh token');

    const now = new Date();
    const graceMs = Number(this.config.get('JWT_REFRESH_GRACE_SECONDS') ?? 15) * 1000;

    const isLive = stored.revokedAt === null && stored.expiresAt >= now;
    // A token that was JUST rotated (so it has a successor) and replayed within
    // the grace window is a benign concurrent/rapid-reload request, not theft.
    // The access token is memory-only by design (ADR-0001), so every reload
    // forces a refresh; without this window two near-simultaneous refreshes of
    // the same cookie would trip reuse detection and nuke the whole session.
    const isWithinRotationGrace =
      stored.revokedAt !== null &&
      stored.replacedByHash !== null &&
      now.getTime() - stored.revokedAt.getTime() <= graceMs;

    if (!isLive && !isWithinRotationGrace) {
      // Genuine reuse, expiry, or a replay of a logged-out token — revoke the
      // whole family so a leaked token cannot outlive its detection.
      await this.prisma.refreshToken.updateMany({
        where: { userId: stored.userId },
        data: { revokedAt: now },
      });
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: stored.userId } });
    const refreshToken = await this.rotateRefreshToken(stored, isLive);
    const authSuccess = this.buildAuthSuccess(user, user.clinicId);
    return { authSuccess, refreshToken };
  }

  /**
   * Issues the successor refresh token for a rotation.
   *
   * - Live predecessor: atomically revoke it and record the successor's hash as
   *   its `replacedByHash`, so a later grace-window replay can be recognised.
   * - Grace-window replay (predecessor already revoked): just mint a fresh
   *   sibling in the same family — the predecessor stays revoked, so repeated
   *   rapid refreshes converge on a working session instead of cascading into
   *   reuse detection.
   */
  private async rotateRefreshToken(
    predecessor: { id: string; userId: string; familyId: string },
    predecessorWasLive: boolean,
  ): Promise<string> {
    if (!predecessorWasLive) {
      return this.issueRefreshToken(predecessor.userId, predecessor.familyId);
    }

    const rawToken = randomBytes(40).toString('hex');
    const tokenHash = hashToken(rawToken);
    const ttlSeconds = Number(this.config.get('JWT_REFRESH_TTL_SECONDS') ?? 2592000);

    await this.prisma.$transaction([
      this.prisma.refreshToken.update({
        where: { id: predecessor.id },
        data: { revokedAt: new Date(), replacedByHash: tokenHash },
      }),
      this.prisma.refreshToken.create({
        data: {
          userId: predecessor.userId,
          tokenHash,
          familyId: predecessor.familyId,
          expiresAt: new Date(Date.now() + ttlSeconds * 1000),
        },
      }),
    ]);

    return rawToken;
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
