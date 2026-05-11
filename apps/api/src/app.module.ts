import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';

import { HealthModule } from './health/health.module';
import { TestUtilitiesModule } from './test-utilities/test-utilities.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        ...(process.env.NODE_ENV === 'development'
          ? { transport: { target: 'pino-pretty', options: { singleLine: true } } }
          : {}),
      },
    }),
    HealthModule,
    // Mounted only in NODE_ENV=test for Cypress + Supertest seeding (plan §M0 + §5.6).
    ...(process.env.NODE_ENV === 'test' ? [TestUtilitiesModule] : []),
  ],
})
export class AppModule {}
