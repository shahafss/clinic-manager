import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class FollowUpsQueryDto extends createZodDto(schemas.dashboardFollowUpsQuerySchema) {}
