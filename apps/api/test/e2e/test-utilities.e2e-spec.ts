import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../../src/app.module';
import { setTestEnv } from '../support/test-env';

setTestEnv();

describe('TestUtilities (e2e)', () => {
  let app: INestApplication;
  const originalEnv = process.env.NODE_ENV;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    process.env.NODE_ENV = originalEnv;
  });

  it('POST /test/reset-and-seed returns 200 when mounted', async () => {
    const response = await request(app.getHttpServer()).post('/test/reset-and-seed').expect(200);
    expect(response.body).toEqual({ ok: true });
  });
});
