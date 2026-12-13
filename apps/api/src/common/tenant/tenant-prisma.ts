import { type Provider } from '@nestjs/common';

import { PrismaService } from '../../database/prisma.service';

import { TenantContext } from './tenant.context';

/** DI token for the tenant-scoped Prisma client. */
export const TENANT_PRISMA = 'TENANT_PRISMA';

/** Models that carry a `clinicId` and must be auto-scoped to the caller's clinic. */
const TENANT_MODELS = new Set([
  'Patient',
  'Attachment',
  'TreatmentType',
  'Appointment',
  'RecurrenceRule',
  'AuditLog',
  'SoapNote',
]);

/** Tenant models that additionally use `deletedAt` for soft deletion. */
const SOFT_DELETE_MODELS = new Set(['Patient', 'Appointment', 'Attachment']);

/** Read operations whose `where` clause should exclude soft-deleted rows. */
const READ_OPERATIONS = new Set([
  'findFirst',
  'findFirstOrThrow',
  'findUnique',
  'findUniqueOrThrow',
  'findMany',
  'count',
  'aggregate',
  'groupBy',
]);

/** Shallow-clones a value into a plain record, or yields a fresh record. */
function asRecord(value: unknown): Record<string, unknown> {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return { ...value };
  }
  return {};
}

/**
 * Injects the caller's `clinicId` into a Prisma operation's arguments so a
 * request can never read or write another clinic's rows. For soft-delete
 * models, read queries also exclude `deletedAt` rows unless the caller has
 * already constrained that field.
 */
function applyTenantScope(
  model: string,
  operation: string,
  args: unknown,
  clinicId: string,
): Record<string, unknown> {
  const next = asRecord(args);

  if (operation === 'create') {
    next.data = { ...asRecord(next.data), clinicId };
    return next;
  }

  if (operation === 'createMany') {
    const rows = next.data;
    next.data = Array.isArray(rows)
      ? rows.map((row) => ({ ...asRecord(row), clinicId }))
      : { ...asRecord(rows), clinicId };
    return next;
  }

  const where = asRecord(next.where);
  where.clinicId = clinicId;
  if (SOFT_DELETE_MODELS.has(model) && READ_OPERATIONS.has(operation) && !('deletedAt' in where)) {
    where.deletedAt = null;
  }
  next.where = where;
  return next;
}

/**
 * Builds a Prisma client extended with row-level tenant isolation. The active
 * `clinicId` is resolved per query from the request-scoped `TenantContext`, so
 * a single extended client is safe to share across all requests.
 */
function buildTenantPrisma(prisma: PrismaService, tenant: TenantContext) {
  return prisma.$extends({
    query: {
      $allModels: {
        $allOperations({ model, operation, args, query }) {
          if (!TENANT_MODELS.has(model)) {
            return query(args);
          }
          return query(applyTenantScope(model, operation, args, tenant.clinicId));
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
