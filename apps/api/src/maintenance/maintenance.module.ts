import { Module } from '@nestjs/common';

import { RefreshTokenPruningService } from './refresh-token-pruning.service';

// DatabaseModule is @Global() — PrismaService is available without importing here.
@Module({
  providers: [RefreshTokenPruningService],
})
export class MaintenanceModule {}
