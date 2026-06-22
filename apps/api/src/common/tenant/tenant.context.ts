import { AsyncLocalStorage } from 'node:async_hooks';

import { Injectable } from '@nestjs/common';

interface TenantStore {
  organizationId: string;
}

/**
 * Singleton that uses AsyncLocalStorage to provide per-request tenant
 * isolation without request-scope injection (which causes DI issues in
 * global guards / Passport strategies).
 */
@Injectable()
export class TenantContext {
  private readonly storage = new AsyncLocalStorage<TenantStore>();

  get organizationId(): string {
    const store = this.storage.getStore();
    if (!store?.organizationId) throw new Error('TenantContext not populated for this request');
    return store.organizationId;
  }

  get isPopulated(): boolean {
    return this.storage.getStore()?.organizationId !== undefined;
  }

  /** Runs `fn` with the tenant context set to `organizationId`. */
  run<T>(organizationId: string, fn: () => T): T {
    return this.storage.run({ organizationId }, fn) as T;
  }
}
