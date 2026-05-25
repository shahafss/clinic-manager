import { Module } from '@nestjs/common';

import { TenantModule } from '../tenant/tenant.module';

import { AuditService } from './audit.service';

/**
 * PHI-access audit module (M6.1).
 *
 * Re-exports the tenant-scoped Prisma client via TenantModule so any module
 * that imports AuditModule gets a working AuditService without needing to
 * also import TenantModule directly.
 */
@Module({
  imports: [TenantModule],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
