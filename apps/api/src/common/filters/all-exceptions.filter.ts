import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as Sentry from '@sentry/nestjs';

import type { schemas } from '@clinic/shared';
import type { Request, Response } from 'express';

type ApiErrorDto = schemas.ApiErrorDto;

const PRISMA_NOT_FOUND = 'P2025';
const PRISMA_UNIQUE_CONSTRAINT = 'P2002';

function mapPrismaError(err: Prisma.PrismaClientKnownRequestError): {
  status: number;
  error: string;
  message: string;
} {
  if (err.code === PRISMA_NOT_FOUND) {
    return { status: HttpStatus.NOT_FOUND, error: 'Not Found', message: 'Resource not found' };
  }
  if (err.code === PRISMA_UNIQUE_CONSTRAINT) {
    return { status: HttpStatus.CONFLICT, error: 'Conflict', message: 'Resource already exists' };
  }
  return {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    error: 'Internal Server Error',
    message: 'An unexpected error occurred',
  };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    // pino-http assigns the generated/propagated request id to req.id
    const requestId = (req as Request & { id?: string | number }).id?.toString();

    let status: number;
    let error: string;
    let message: string | string[];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const response = exception.getResponse();
      if (typeof response === 'string') {
        error = exception.constructor.name.replace('Exception', '');
        message = response;
      } else if (typeof response === 'object' && response !== null) {
        const r = response as Record<string, unknown>;
        error = (r['error'] as string | undefined) ?? exception.constructor.name;
        message = (r['message'] as string | string[] | undefined) ?? exception.message;
      } else {
        error = 'Error';
        message = exception.message;
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      const mapped = mapPrismaError(exception);
      status = mapped.status;
      error = mapped.error;
      message = mapped.message;
      this.logger.error(
        { err: exception, code: exception.code, requestId },
        'Prisma error mapped by AllExceptionsFilter',
      );
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      error = 'Internal Server Error';
      // Never leak internal error details in the response; full error is logged server-side.
      message = 'An unexpected error occurred';
      this.logger.error(
        { err: exception, requestId },
        'Unhandled exception caught by AllExceptionsFilter',
      );
      Sentry.withScope((scope) => {
        if (requestId) scope.setTag('requestId', requestId);
        Sentry.captureException(exception);
      });
    }

    const body: ApiErrorDto = {
      statusCode: status,
      error,
      message,
      ...(requestId !== undefined ? { requestId } : {}),
    };

    res.status(status).json(body);
  }
}
