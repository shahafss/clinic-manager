import { join } from 'node:path';

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';

import { AppointmentModule } from './appointments/appointment.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';
import { TenantInterceptor } from './common/tenant/tenant.interceptor';
import { TenantModule } from './common/tenant/tenant.module';
import { validateEnv } from './config/env.validation';
import { DashboardModule } from './dashboard/dashboard.module';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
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
        ...(isProduction
          ? {}
          : { transport: { target: 'pino-pretty', options: { singleLine: true } } }),
      },
    }),
    DatabaseModule,
    TenantModule,
    AuthModule,
    HealthModule,
    PatientModule,
    TreatmentTypeModule,
    AppointmentModule,
    DashboardModule,
    SoapNoteModule,
    ...(process.env.NODE_ENV === 'test' ? [TestUtilitiesModule] : []),
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: TenantInterceptor },
  ],
})
export class AppModule {}
