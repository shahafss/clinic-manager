import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { Public } from '../auth/decorators/public.decorator';

import { HealthService } from './health.service';

import type { health } from '@clinic/shared';

@ApiTags('health')
@Controller()
@Public()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get('healthz')
  @ApiOkResponse({ description: 'Liveness probe' })
  liveness(): health.HealthResponse {
    return this.healthService.snapshot();
  }

  @Get('readyz')
  @ApiOkResponse({ description: 'Readiness probe' })
  readiness(): health.HealthResponse {
    return this.healthService.snapshot();
  }
}
