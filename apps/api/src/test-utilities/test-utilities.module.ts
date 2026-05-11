import { Module } from '@nestjs/common';

import { TestUtilitiesController } from './test-utilities.controller';
import { TestUtilitiesService } from './test-utilities.service';

@Module({
  controllers: [TestUtilitiesController],
  providers: [TestUtilitiesService],
})
export class TestUtilitiesModule {}
