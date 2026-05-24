import { Module } from '@nestjs/common';

import { SoapNoteController } from './soap-note.controller';
import { SoapNoteService } from './soap-note.service';

@Module({
  controllers: [SoapNoteController],
  providers: [SoapNoteService],
})
export class SoapNoteModule {}
