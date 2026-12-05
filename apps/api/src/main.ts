// Must stay the first import: Sentry has to initialise before the modules it instruments load.
import './instrument';
import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { ZodValidationPipe } from 'nestjs-zod';

import { AppModule } from './app.module';
import { corsOptions } from './config/cors.config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));

  // Trust the first proxy hop (Vercel → Railway) so x-forwarded-for yields
  // the real client IP for throttling and request-id correlation.
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  app.use(compression());
  app.use(helmet());
  app.use(cookieParser());
  app.enableCors(corsOptions());
  app.useGlobalPipes(new ZodValidationPipe());

  // Graceful shutdown: lets in-flight requests complete before PrismaService tears down.
  app.enableShutdownHooks();

  // Swagger is development/staging only — never expose the schema in production.
  if (process.env.NODE_ENV !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Clinic Manager API')
      .setVersion('0.0.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = Number(process.env.PORT || process.env.API_PORT || 4000);
  await app.listen(port, '0.0.0.0');
}

bootstrap().catch((err) => {
  console.error('Fatal error during bootstrap:', err);
  process.exit(1);
});
