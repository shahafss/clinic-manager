import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';

import { AppointmentModule } from './appointments/appointment.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { ThrottlerBehindProxyGuard } from './common/guards/throttler-behind-proxy.guard';
import { TenantInterceptor } from './common/tenant/tenant.interceptor';
import { TenantModule } from './common/tenant/tenant.module';
import { validateEnv } from './config/env.validation';
import { DashboardModule } from './dashboard/dashboard.module';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { PINO_REDACT_CONFIG, serializeLoggedRequest } from './logger/pino.config';
import { MaintenanceModule } from './maintenance/maintenance.module';
import { PatientModule } from './patients/patient.module';
import { SoapNoteModule } from './soap-notes/soap-note.module';
import { TestUtilitiesModule } from './test-utilities/test-utilities.module';
import { TreatmentTypeModule } from './treatment-types/treatment-type.module';

const isProduction = process.env.NODE_ENV === 'production';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // CWD is apps/api/ when started by nest CLI or turbo dev.
      // Try local .env first, then fall back to the monorepo root .env.
      envFilePath: [join(process.cwd(), '.env'), join(process.cwd(), '../../.env')],
      validate: validateEnv,
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        // Prefer caller-supplied x-request-id for correlation; generate UUID otherwise.
        genReqId: (req) => (req.headers['x-request-id'] as string | undefined) ?? randomUUID(),
        // Never log auth headers or token fields in any environment.
        redact: PINO_REDACT_CONFIG,
        // Never log query strings: patient search sends patient names in `?q=`.
        serializers: { req: serializeLoggedRequest },
        ...(isProduction
          ? {}
          : { transport: { target: 'pino-pretty', options: { singleLine: true } } }),
      },
    }),
    ThrottlerModule.forRoot({
      // Disable rate limiting entirely outside production. Access tokens are
      // memory-only (ADR-0001), so local dev/manual testing fires a /auth/refresh
      // on every F5 — throttling there only gets in the way. Prod still enforces.
      skipIf: () => process.env.NODE_ENV !== 'production',
      throttlers: [
        // ONE global throttler. In @nestjs/throttler v6 every *named* throttler in
        // this array applies to *every* route simultaneously, and @Throttle() only
        // OVERRIDES a named bucket — it does not exclude the others. Defining
        // separate login/signup/refresh buckets here is therefore a trap: the
        // strictest one (signup) silently caps all endpoints. Per-route auth limits
        // are applied by overriding this single 'default' bucket via @Throttle({
        // default: { ... } }) in auth.controller.ts.
        {
          name: 'default',
          ttl: 60_000,
          limit: 100,
        },
      ],
    }),
    DatabaseModule,
    ScheduleModule.forRoot(),
    TenantModule,
    AuthModule,
    HealthModule,
    PatientModule,
    TreatmentTypeModule,
    AppointmentModule,
    DashboardModule,
    SoapNoteModule,
    ...(process.env.NODE_ENV === 'test' ? [TestUtilitiesModule] : []),
    MaintenanceModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_GUARD, useClass: ThrottlerBehindProxyGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: TenantInterceptor },
  ],
})
export class AppModule {}
