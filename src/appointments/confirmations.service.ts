import { Injectable } from '@nestjs/common';
import { DoctorsService } from '../doctors/doctors.service.js';
import { Mailer } from '../notifications/mailer.js';
import type { User } from '../users/user.js';
import type { Appointment } from './appointment.js';

@Injectable()
export class ConfirmationsService {
  constructor(
    private readonly doctors: DoctorsService,
    private readonly mailer: Mailer,
  ) {}

  async send(patient: User, appointment: Appointment): Promise<void> {
    const doctor = await this.doctors.get(appointment.doctorId);
    const time = new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(appointment.startAt);
    await this.mailer.send(
      patient.email,
      'Xác nhận lịch khám',
      `Bạn đã đặt lịch với bác sĩ ${doctor.fullName} lúc ${time}.`,
    );
  }
}
