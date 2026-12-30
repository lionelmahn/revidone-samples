import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { DoctorsController } from './doctors.controller.js';
import { DoctorsRepository } from './doctors.repository.js';
import { DoctorsService } from './doctors.service.js';
import { FeesController } from './fees.controller.js';

@Module({
  imports: [AuthModule],
  controllers: [DoctorsController, FeesController],
  providers: [DoctorsRepository, DoctorsService],
  exports: [DoctorsRepository, DoctorsService],
})
export class DoctorsModule {}
