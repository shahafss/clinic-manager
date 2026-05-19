import { Injectable } from '@nestjs/common';

import { PrismaService } from '../database/prisma.service';

@Injectable()
export class TestUtilitiesService {
  constructor(private prisma: PrismaService) {}

  async resetAndSeed(): Promise<void> {
    // Truncate in dependency order (children before parents)
    await this.prisma.$transaction([
      this.prisma.attachment.deleteMany(),
      this.prisma.appointment.deleteMany(),
      this.prisma.recurrenceRule.deleteMany(),
      this.prisma.patient.deleteMany(),
      this.prisma.treatmentType.deleteMany(),
      this.prisma.refreshToken.deleteMany(),
      this.prisma.user.deleteMany(),
      this.prisma.clinic.deleteMany(),
    ]);
  }
}
