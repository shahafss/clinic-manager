import { Module } from '@nestjs/common';

import { AuditModule } from '../common/audit/audit.module';
import { StorageModule } from '../common/storage/storage.module';

import { PatientController } from './patient.controller';
import { PatientService } from './patient.service';

@Module({
  imports: [StorageModule, AuditModule],
  controllers: [PatientController],
  providers: [PatientService],
})
export class PatientModule {}
