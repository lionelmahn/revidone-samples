import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { DoctorsImportService } from './doctors-import.service.js';
import { DoctorsController } from './doctors.controller.js';
import { DoctorsRepository } from './doctors.repository.js';
import { DoctorsService } from './doctors.service.js';

@Module({
  imports: [AuthModule],
  controllers: [DoctorsController],
  providers: [DoctorsRepository, DoctorsService, DoctorsImportService],
  exports: [DoctorsRepository, DoctorsService],
})
export class DoctorsModule {}
