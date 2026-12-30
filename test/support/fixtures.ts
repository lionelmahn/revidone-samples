import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { App } from 'supertest/types.js';
import { AppModule } from '../../src/app.module.js';
import type { Appointment } from '../../src/appointments/appointment.js';
import { AppointmentsRepository } from '../../src/appointments/appointments.repository.js';
import { hashPassword } from '../../src/auth/password.js';
import { SessionsRepository } from '../../src/auth/sessions.repository.js';
import { Clock } from '../../src/common/clock.js';
import type { Doctor } from '../../src/doctors/doctor.js';
import { DoctorsRepository } from '../../src/doctors/doctors.repository.js';
import { Mailer } from '../../src/notifications/mailer.js';
import type { User } from '../../src/users/user.js';
import { UsersRepository } from '../../src/users/users.repository.js';

export const PASSWORD = 'matkhau123';
const PASSWORD_HASH = await hashPassword(PASSWORD);

export class FakeClock extends Clock {
  constructor(private current: Date) {
    super();
  }

  now(): Date {
    return new Date(this.current);
  }

  set(value: string): void {
    this.current = new Date(value);
  }
}

export class FakeMailer extends Mailer {
  readonly sent: { to: string; subject: string; body: string }[] = [];

  async send(to: string, subject: string, body: string): Promise<void> {
    this.sent.push({ to, subject, body });
  }
}

/** Ứng dụng chạy thật, chỉ thay đồng hồ và phần gửi email. Bây giờ là 08:00 thứ Hai 18/01/2027 */
export async function createTestApp() {
  const clock = new FakeClock(new Date('2027-01-18T08:00:00+07:00'));
  const mailer = new FakeMailer();
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(Clock)
    .useValue(clock)
    .overrideProvider(Mailer)
    .useValue(mailer)
    .compile();
  const app: INestApplication<App> = module.createNestApplication();
  await app.init();

  const users = app.get(UsersRepository);
  const doctors = app.get(DoctorsRepository);
  const appointments = app.get(AppointmentsRepository);

  return {
    app,
    clock,
    mailer,
    users,
    doctors,
    appointments,

    async addUser(data: Partial<User> = {}): Promise<User> {
      const id = randomUUID();
      const user: User = {
        id,
        email: `${id}@book.test`,
        passwordHash: PASSWORD_HASH,
        fullName: 'Trần Văn Tuấn',
        phone: null,
        birthDate: null,
        role: 'PATIENT',
        ...data,
      };
      await users.save(user);
      return user;
    },

    async addDoctor(data: Partial<Doctor> = {}): Promise<Doctor> {
      const doctor: Doctor = {
        id: randomUUID(),
        userId: null,
        fullName: 'Nguyễn Thị Lan',
        specialty: 'Nội tổng quát',
        fee: 200_000,
        ...data,
      };
      await doctors.save(doctor);
      return doctor;
    },

    async addAppointment(
      data: Pick<Appointment, 'patientId' | 'doctorId'> & Partial<Appointment>,
    ): Promise<Appointment> {
      const appointment: Appointment = {
        id: randomUUID(),
        startAt: new Date('2027-01-19T09:00:00+07:00'),
        durationMinutes: 30,
        status: 'BOOKED',
        note: null,
        createdAt: clock.now(),
        ...data,
      };
      await appointments.save(appointment);
      return appointment;
    },

    async bearer(user: User): Promise<string> {
      return `Bearer ${await app.get(SessionsRepository).create(user.id)}`;
    },
  };
}

export type TestApp = Awaited<ReturnType<typeof createTestApp>>;
