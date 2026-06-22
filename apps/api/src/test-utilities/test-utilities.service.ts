import { ForbiddenException, Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service';

function assertTestDatabase(): void {
  const url = process.env.DATABASE_URL ?? '';
  if (!/_test(\?|$)/.test(url) && !/\/boilerplate_test/.test(url) && !/\/clinic_test/.test(url)) {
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

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.deleteMany(),
      this.prisma.refreshToken.deleteMany(),
      this.prisma.user.deleteMany(),
      this.prisma.organization.deleteMany(),
    ]);
  }
}
