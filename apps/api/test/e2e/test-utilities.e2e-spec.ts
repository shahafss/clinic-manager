import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../../src/app.module';
import { bootTestDatabase, type BootedTestDb } from '../support/postgres-container';

describe('TestUtilities (e2e)', () => {
  let app: INestApplication;
  let db: BootedTestDb;
  const originalEnv = process.env.NODE_ENV;

  beforeAll(async () => {
    db = await bootTestDatabase();
    process.env.NODE_ENV = 'test';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication({ logger: false });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await db.stop();
    process.env.NODE_ENV = originalEnv;
  });

  it('POST /test/reset-and-seed returns 200 when mounted', async () => {
    const response = await request(app.getHttpServer()).post('/test/reset-and-seed').expect(200);
    expect(response.body).toEqual({ ok: true });
  });
});
