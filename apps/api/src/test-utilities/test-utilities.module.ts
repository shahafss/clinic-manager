import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';

import { TestUtilitiesController } from './test-utilities.controller';
import { TestUtilitiesService } from './test-utilities.service';

@Module({
  imports: [AuthModule],
  controllers: [TestUtilitiesController],
  providers: [TestUtilitiesService],
})
export class TestUtilitiesModule {}
