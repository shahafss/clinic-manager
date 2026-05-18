import { Module } from '@nestjs/common';

import { TreatmentTypeController } from './treatment-type.controller';
import { TreatmentTypeService } from './treatment-type.service';

@Module({
  controllers: [TreatmentTypeController],
  providers: [TreatmentTypeService],
})
export class TreatmentTypeModule {}
