import { schemas } from '@clinic/shared';
import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';

import { TENANT_PRISMA, type TenantPrismaClient } from '../common/tenant/tenant-prisma';
import { TenantContext } from '../common/tenant/tenant.context';

import type { Prisma, TreatmentType } from '@prisma/client';

function toResponse(row: TreatmentType): schemas.TreatmentTypeResponse {
  return {
    id: row.id,
    clinicId: row.clinicId,
    name: row.name,
    defaultDurationMin: row.defaultDurationMin,
    colorHex: row.colorHex,
    defaultPriceCents: row.defaultPriceCents,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

@Injectable()
export class TreatmentTypeService {
  constructor(
    @Inject(TENANT_PRISMA) private readonly db: TenantPrismaClient,
    private readonly tenant: TenantContext,
  ) {}

  async list(includeInactive: boolean): Promise<schemas.TreatmentTypeResponse[]> {
    const where: Prisma.TreatmentTypeWhereInput = includeInactive ? {} : { isActive: true };
    const rows = await this.db.treatmentType.findMany({
      where,
      orderBy: { name: 'asc' },
    });
    return rows.map(toResponse);
  }

  async getById(id: string): Promise<schemas.TreatmentTypeResponse> {
    return toResponse(await this.findOrThrow(id));
  }

  async create(input: schemas.CreateTreatmentTypeInput): Promise<schemas.TreatmentTypeResponse> {
    await this.assertNameAvailable(input.name);
    const row = await this.db.treatmentType.create({
      data: {
        clinicId: this.tenant.clinicId,
        name: input.name,
        defaultDurationMin: input.defaultDurationMin,
        colorHex: input.colorHex,
        defaultPriceCents: input.defaultPriceCents ?? null,
      },
    });
    return toResponse(row);
  }

  async update(
    id: string,
    input: schemas.UpdateTreatmentTypeInput,
  ): Promise<schemas.TreatmentTypeResponse> {
    await this.findOrThrow(id);

    if (input.name !== undefined) {
      await this.assertNameAvailable(input.name, id);
    }

    const data: Prisma.TreatmentTypeUpdateInput = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.defaultDurationMin !== undefined) data.defaultDurationMin = input.defaultDurationMin;
    if (input.colorHex !== undefined) data.colorHex = input.colorHex;
    if (input.defaultPriceCents !== undefined) data.defaultPriceCents = input.defaultPriceCents;
    if (input.isActive !== undefined) data.isActive = input.isActive;

    const row = await this.db.treatmentType.update({ where: { id }, data });
    return toResponse(row);
  }

  async deactivate(id: string): Promise<schemas.TreatmentTypeResponse> {
    await this.findOrThrow(id);
    const row = await this.db.treatmentType.update({
      where: { id },
      data: { isActive: false },
    });
    return toResponse(row);
  }

  private async findOrThrow(id: string): Promise<TreatmentType> {
    const row = await this.db.treatmentType.findFirst({ where: { id } });
    if (!row) throw new NotFoundException('Treatment type not found');
    return row;
  }

  private async assertNameAvailable(name: string, excludeId?: string): Promise<void> {
    const existing = await this.db.treatmentType.findFirst({
      where: { name, clinicId: this.tenant.clinicId },
    });
    if (existing && existing.id !== excludeId) {
      throw new ConflictException('Treatment type name already exists in this clinic');
    }
  }
}
