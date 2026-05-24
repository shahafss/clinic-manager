import { assertTestDatabaseUrl } from './test-env';

describe('assertTestDatabaseUrl', () => {
  it('accepts a URL whose database name ends in _test', () => {
    expect(() =>
      assertTestDatabaseUrl('postgresql://clinic:clinic@localhost:5432/clinic_test?schema=public'),
    ).not.toThrow();
  });

  it('accepts a URL with a _test database and no query string', () => {
    expect(() =>
      assertTestDatabaseUrl('postgresql://clinic:clinic@localhost:5432/clinic_test'),
    ).not.toThrow();
  });

  it('refuses the dev database', () => {
    expect(() =>
      assertTestDatabaseUrl('postgresql://clinic:clinic@localhost:5432/clinic?schema=public'),
    ).toThrow(/Refusing to run tests/);
  });

  it('refuses a production-looking URL', () => {
    expect(() =>
      assertTestDatabaseUrl('postgresql://prod:secret@db.prod.example/clinic_production'),
    ).toThrow(/Refusing to run tests/);
  });

  it('refuses an empty URL', () => {
    expect(() => assertTestDatabaseUrl('')).toThrow(/Refusing to run tests/);
  });
});
