import { Global, Module } from '@nestjs/common';

import { TENANT_PRISMA, tenantPrismaProvider } from './tenant-prisma';
import { TenantContext } from './tenant.context';
import { TenantInterceptor } from './tenant.interceptor';

@Global()
@Module({
  providers: [TenantContext, TenantInterceptor, tenantPrismaProvider],
  exports: [TenantContext, TenantInterceptor, TENANT_PRISMA],
})
export class TenantModule {}
