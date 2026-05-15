import { AsyncLocalStorage } from 'node:async_hooks';

import { Injectable } from '@nestjs/common';

interface TenantStore {
  clinicId: string;
}

/**
 * Singleton that uses AsyncLocalStorage to provide per-request tenant
 * isolation without request-scope injection (which causes DI issues in
 * global guards / Passport strategies).
 */
@Injectable()
export class TenantContext {
  private readonly storage = new AsyncLocalStorage<TenantStore>();

  get clinicId(): string {
    const store = this.storage.getStore();
    if (!store?.clinicId) throw new Error('TenantContext not populated for this request');
    return store.clinicId;
  }

  get isPopulated(): boolean {
    return this.storage.getStore()?.clinicId !== undefined;
  }

  /** Runs `fn` with the tenant context set to `clinicId`. */
  run<T>(clinicId: string, fn: () => T): T {
    return this.storage.run({ clinicId }, fn) as T;
  }
}
