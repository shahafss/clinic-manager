/**
 * Shared pino-http configuration for LoggerModule.forRoot().
 * Extracted here so the redact paths can be asserted in unit tests
 * without spinning up the full NestJS application.
 */
export const PINO_REDACT_CONFIG: { paths: string[]; censor: string } = {
  paths: [
    'req.headers.authorization',
    'req.headers.cookie',
    'res.headers["set-cookie"]',
    '*.password',
    '*.accessToken',
    '*.refreshToken',
  ],
  censor: '[REDACTED]',
};
