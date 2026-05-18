import { Module } from '@nestjs/common';

import { StorageModule } from '../common/storage/storage.module';

import { PatientController } from './patient.controller';
import { PatientService } from './patient.service';

@Module({
  imports: [StorageModule],
  controllers: [PatientController],
  providers: [PatientService],
})
export class PatientModule {}
