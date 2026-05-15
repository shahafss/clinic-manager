import { Controller, HttpCode, Post } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';

import { Public } from '../auth/decorators/public.decorator';

import { TestUtilitiesService } from './test-utilities.service';

/**
 * NEVER mounted in production. AppModule only imports `TestUtilitiesModule`
 * when `NODE_ENV === 'test'`. Used by Cypress tasks + Supertest to bring the
 * database back to a known state between specs (plan §5.6 Layer 3).
 */
@ApiExcludeController()
@Controller('test')
export class TestUtilitiesController {
  constructor(private readonly testUtilities: TestUtilitiesService) {}

  @Post('reset-and-seed')
  @Public()
  @HttpCode(200)
  async resetAndSeed(): Promise<{ ok: true }> {
    await this.testUtilities.resetAndSeed();
    return { ok: true };
  }
}
