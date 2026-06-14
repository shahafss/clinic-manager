import { createHash, randomBytes } from 'node:crypto';

import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { PrismaService } from '../database/prisma.service';

import type { auth } from '@clinic/shared';
import type { RefreshToken, User } from '@prisma/client';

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
    const graceMs = Number(this.config.get('JWT_REFRESH_GRACE_SECONDS') ?? 15) * 1000;
    const ttlSeconds = Number(this.config.get('JWT_REFRESH_TTL_SECONDS') ?? 2592000);

    // Serialize concurrent refreshes of the SAME token with a row lock. The
    // access token is memory-only by design (ADR-0001), so every reload forces
    // a refresh; rapid F5 or multiple tabs fire several refreshes in the same
    // instant. Without the lock they all read a live row, each mint a successor,
    // and a follower that reads an already-revoked row trips reuse detection and
    // nukes the session. With `SELECT … FOR UPDATE` the first request rotates
    // and the rest serialize behind it and fall through to the grace branch.
    const outcome = await this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<RefreshToken[]>`
        SELECT * FROM "RefreshToken" WHERE "tokenHash" = ${tokenHash} FOR UPDATE
      `;
      const stored = rows[0];
      if (!stored) return { kind: 'invalid' as const };

      const now = new Date();
      const revokedAt = stored.revokedAt === null ? null : new Date(stored.revokedAt);
      const isLive = revokedAt === null && new Date(stored.expiresAt) >= now;
      // A token that was JUST rotated (so it has a successor) and replayed
      // within the grace window is a benign concurrent/rapid-reload request,
      // not theft — mint a sibling instead of cascading into reuse detection.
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
      // Revoke the whole family OUTSIDE the lock transaction so the revocation
      // commits even though the request fails with 401.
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
