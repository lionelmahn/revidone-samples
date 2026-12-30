import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { DoctorsModule } from '../doctors/doctors.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { AppointmentsController } from './appointments.controller.js';
import { AppointmentsRepository } from './appointments.repository.js';
import { AppointmentsService } from './appointments.service.js';
import { FreeSlotsController } from './free-slots.controller.js';
import { FreeSlotsService } from './free-slots.service.js';
import { RemindersService } from './reminders.service.js';

@Module({
  imports: [AuthModule, DoctorsModule, NotificationsModule],
  controllers: [AppointmentsController, FreeSlotsController],
  providers: [
    AppointmentsRepository,
    AppointmentsService,
    FreeSlotsService,
    RemindersService,
  ],
  exports: [AppointmentsRepository, RemindersService],
})
export class AppointmentsModule {}
