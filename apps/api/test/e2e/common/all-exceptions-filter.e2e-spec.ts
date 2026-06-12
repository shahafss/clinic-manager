import { Controller, Get, type INestApplication, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../../src/app.module';
import { Public } from '../../../src/auth/decorators/public.decorator';
import { bootTestDatabase, type BootedTestDb } from '../../support/postgres-container';

import type { schemas } from '@clinic/shared';

type ApiErrorDto = schemas.ApiErrorDto;

/** Minimal controller that intentionally throws mapped and unmapped errors. */
@Controller('__test-errors')
class ErrorProbeController {
  @Public()
  @Get('not-found')
  throwNotFound(): never {
    throw new NotFoundException('resource missing');
  }

  @Public()
  @Get('unknown')
  throwUnknown(): never {
    throw new Error('Internal surprise');
  }
}

async function buildApp(db: BootedTestDb): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
    controllers: [ErrorProbeController],
  }).compile();
  const app = moduleRef.createNestApplication({ logger: false });
  app.use(cookieParser());
  app.useGlobalPipes(new ZodValidationPipe());
  await app.init();
  void db;
  return app;
}

describe('AllExceptionsFilter (e2e)', () => {
  let app: INestApplication;
  let db: BootedTestDb;

  beforeAll(async () => {
    db = await bootTestDatabase();
    app = await buildApp(db);
  });

  afterAll(async () => {
    await app.close();
    await db.stop();
  });

  it('NotFoundException maps to 404 with apiErrorSchema body', async () => {
    const res = await request(app.getHttpServer()).get('/__test-errors/not-found').expect(404);

    const body = res.body as ApiErrorDto;
    expect(body.statusCode).toBe(404);
    expect(typeof body.error).toBe('string');
    expect(body.message).toBeDefined();
  });

  it('unknown Error maps to sanitized 500 with no stack trace', async () => {
    const res = await request(app.getHttpServer()).get('/__test-errors/unknown').expect(500);

    const body = res.body as ApiErrorDto;
    expect(body.statusCode).toBe(500);
    expect(typeof body.error).toBe('string');
    // Must not leak internal error message or stack in production-like env
    expect(JSON.stringify(body)).not.toContain('Internal surprise');
    expect(JSON.stringify(body)).not.toContain('stack');
  });

  it('error response includes requestId when x-request-id header is sent', async () => {
    const correlationId = 'test-req-id-12345';
    const res = await request(app.getHttpServer())
      .get('/__test-errors/not-found')
      .set('x-request-id', correlationId)
      .expect(404);

    const body = res.body as ApiErrorDto;
    expect(body.requestId).toBe(correlationId);
  });
});
