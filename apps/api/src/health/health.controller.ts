import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { HealthService } from './health.service';

import type { health } from '@clinic/shared';

@ApiTags('health')
@Controller()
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
