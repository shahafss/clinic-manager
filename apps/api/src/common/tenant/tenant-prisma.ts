import { type Provider } from '@nestjs/common';

import { PrismaService } from '../../database/prisma.service';

import { TenantContext } from './tenant.context';

/** DI token for the tenant-scoped Prisma client. */
export const TENANT_PRISMA = 'TENANT_PRISMA';

/**
 * Models that carry an `organizationId` and must be auto-scoped to the
 * caller's organization. Add future domain models here as the boilerplate grows.
 */
const TENANT_MODELS = new Set<string>([
  // Reserved for future domain models that are organization-scoped.
  // Example: 'Project', 'Resource', etc.
]);

/** Shallow-clones a value into a plain record, or yields a fresh record. */
function asRecord(value: unknown): Record<string, unknown> {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return { ...value };
  }
  return {};
}

function applyTenantScope(
  operation: string,
  args: unknown,
  organizationId: string,
): Record<string, unknown> {
  const next = asRecord(args);

  if (operation === 'create') {
    next.data = { ...asRecord(next.data), organizationId };
    return next;
  }

  if (operation === 'createMany') {
    const rows = next.data;
    next.data = Array.isArray(rows)
      ? rows.map((row) => ({ ...asRecord(row), organizationId }))
      : { ...asRecord(rows), organizationId };
    return next;
  }

  const where = asRecord(next.where);
  where.organizationId = organizationId;
  next.where = where;
  return next;
}

function buildTenantPrisma(prisma: PrismaService, tenant: TenantContext) {
  return prisma.$extends({
    query: {
      $allModels: {
        $allOperations({ model, operation, args, query }) {
          if (!TENANT_MODELS.has(model)) {
            return query(args);
          }
          return query(applyTenantScope(operation, args, tenant.organizationId));
        },
      },
    },
  });
}

/** The concrete type of the tenant-scoped Prisma client (for service injection). */
export type TenantPrismaClient = ReturnType<typeof buildTenantPrisma>;

export const tenantPrismaProvider: Provider = {
  provide: TENANT_PRISMA,
  inject: [PrismaService, TenantContext],
  useFactory: (prisma: PrismaService, tenant: TenantContext): TenantPrismaClient =>
    buildTenantPrisma(prisma, tenant),
};
