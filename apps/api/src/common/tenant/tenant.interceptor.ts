import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';

import { TenantContext } from './tenant.context';

import type { JwtPayload } from '../../auth/decorators/current-user.decorator';

/** Wraps every authenticated request's handler in the tenant's async context. */
@Injectable()
export class TenantInterceptor implements NestInterceptor {
  constructor(private readonly tenantContext: TenantContext) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<{ user?: JwtPayload }>();
    const organizationId = req.user?.organizationId;
    if (!organizationId) return next.handle();

    return new Observable((subscriber) => {
      this.tenantContext.run(organizationId, () => {
        const subscription = next.handle().subscribe({
          next: (v) => subscriber.next(v),
          error: (e) => subscriber.error(e),
          complete: () => subscriber.complete(),
        });
        return () => subscription.unsubscribe();
      });
    });
  }
}
