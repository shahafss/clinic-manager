import { ForbiddenException, Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service';

/**
 * The `/test/reset-and-seed` endpoint truncates every tenant table. It is only
 * mounted when `NODE_ENV === 'test'` (see `AppModule`), but we add a second
 * guard here so a misconfigured run can never destroy a dev or production DB.
 */
function assertTestDatabase(): void {
  const url = process.env.DATABASE_URL ?? '';
  if (!/_test(\?|$)/.test(url) && !/\/clinic_test/.test(url)) {
    throw new ForbiddenException(
      'Refusing to reset a non-test database. ' +
        'TestUtilitiesService requires DATABASE_URL to point at a *_test database.',
    );
  }
}

@Injectable()
export class TestUtilitiesService {
  constructor(private prisma: PrismaService) {}

  async resetAndSeed(): Promise<void> {
    assertTestDatabase();

    // Truncate in dependency order (children before parents).
    // AuditLog (M6.1) has FKs to both User and Clinic — wipe it first so
    // the User/Clinic deletions below don't violate the FK constraint.
    await this.prisma.$transaction([
      this.prisma.auditLog.deleteMany(),
      this.prisma.soapNote.deleteMany(),
      this.prisma.attachment.deleteMany(),
      this.prisma.appointment.deleteMany(),
      this.prisma.recurrenceRule.deleteMany(),
      this.prisma.patient.deleteMany(),
      this.prisma.treatmentType.deleteMany(),
      this.prisma.passwordResetToken.deleteMany(),
      this.prisma.refreshToken.deleteMany(),
      this.prisma.user.deleteMany(),
      this.prisma.clinic.deleteMany(),
    ]);
  }
}
