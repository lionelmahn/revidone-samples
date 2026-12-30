import { Injectable } from '@nestjs/common';
import { DoctorsService } from '../doctors/doctors.service.js';
import { Mailer } from '../notifications/mailer.js';
import type { User } from '../users/user.js';
import type { Appointment } from './appointment.js';

@Injectable()
export class RemindersService {
  constructor(
    private readonly doctors: DoctorsService,
    private readonly mailer: Mailer,
  ) {}

  async remindPatient(patient: User, appointment: Appointment): Promise<void> {
    const doctor = await this.doctors.get(appointment.doctorId);
    const time = new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(appointment.startAt);
    await this.mailer.send(
      patient.email,
      'Nhắc lịch khám',
      `Bạn có lịch khám với bác sĩ ${doctor.fullName} lúc ${time}.`,
    );
  }

  async remindDoctor(
    doctorEmail: string,
    patient: User,
    appointment: Appointment,
  ): Promise<void> {
    const time = new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(appointment.startAt);
    await this.mailer.send(
      doctorEmail,
      'Lịch khám sắp tới',
      `Bệnh nhân ${patient.fullName} có lịch khám lúc ${time}.`,
    );
  }
}
