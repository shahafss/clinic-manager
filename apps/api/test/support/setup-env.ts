/**
 * Jest setupFiles entry point — runs in the test worker process BEFORE any
 * test file or its module imports are evaluated. This guarantees that
 * ConfigModule.forRoot()'s synchronous `validate` call sees valid env vars even
 * before the per-spec `bootTestDatabase()` → `setTestEnv()` flow executes.
 */
import { setTestEnv } from './test-env';

setTestEnv();
