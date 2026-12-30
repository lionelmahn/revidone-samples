import { Module } from '@nestjs/common';
import { AppointmentsModule } from './appointments/appointments.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CommonModule } from './common/common.module.js';
import { DemoDataService } from './demo-data.service.js';
import { DoctorsModule } from './doctors/doctors.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    CommonModule,
    UsersModule,
    AuthModule,
    DoctorsModule,
    AppointmentsModule,
  ],
  providers: [DemoDataService],
})
export class AppModule {}
