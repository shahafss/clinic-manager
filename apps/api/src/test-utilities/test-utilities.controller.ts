import { auth } from '@clinic/shared';
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { createZodDto } from 'nestjs-zod';

import { AuthService } from '../auth/auth.service';
import { Public } from '../auth/decorators/public.decorator';

import { TestUtilitiesService } from './test-utilities.service';

class IssueResetTokenDto extends createZodDto(auth.ForgotPasswordRequest) {}

/**
 * NEVER mounted in production. AppModule only imports `TestUtilitiesModule`
 * when `NODE_ENV === 'test'`. Used by Cypress tasks + Supertest to bring the
 * database back to a known state between specs (plan §5.6 Layer 3).
 */
@ApiExcludeController()
@Controller('test')
export class TestUtilitiesController {
  constructor(
    private readonly testUtilities: TestUtilitiesService,
    private readonly authService: AuthService,
  ) {}

  @Post('reset-and-seed')
  @Public()
  @HttpCode(200)
  async resetAndSeed(): Promise<{ ok: true }> {
    await this.testUtilities.resetAndSeed();
    return { ok: true };
  }

  /**
   * Test-only seam: mints a real password-reset token for a known email so
   * Cypress can exercise the full reset flow without scraping the sent email.
   * Returns the RAW token (or null when no user matches).
   */
  @Post('issue-reset-token')
  @Public()
  @HttpCode(200)
  async issueResetToken(@Body() dto: IssueResetTokenDto): Promise<{ token: string | null }> {
    const token = await this.authService.createPasswordResetToken(dto.email);
    return { token };
  }
}
