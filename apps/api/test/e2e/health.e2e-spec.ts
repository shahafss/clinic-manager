import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../src/app.module';
import { setTestEnv } from '../support/test-env';

setTestEnv();

describe('Health (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    app.useGlobalPipes(new ZodValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /healthz returns ok + ISO timestamp', async () => {
    const response = await request(app.getHttpServer()).get('/healthz').expect(200);
    expect(response.body).toMatchObject({
      status: 'ok',
      service: '@clinic/api',
    });
    expect(typeof response.body.timestamp).toBe('string');
    expect(() => new Date(response.body.timestamp).toISOString()).not.toThrow();
  });

  it('GET /readyz returns the same envelope', async () => {
    const response = await request(app.getHttpServer()).get('/readyz').expect(200);
    expect(response.body.status).toBe('ok');
  });
});
