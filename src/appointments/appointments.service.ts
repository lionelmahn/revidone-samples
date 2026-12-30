import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { Clock } from '../common/clock.js';
import { DoctorsService } from '../doctors/doctors.service.js';
import { SLOT_MINUTES, type Appointment } from './appointment.js';
import { AppointmentsRepository } from './appointments.repository.js';

export interface CreateAppointmentInput {
  doctorId: string;
  startAt: Date;
  note?: string;
}

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly appointments: AppointmentsRepository,
    private readonly doctors: DoctorsService,
    private readonly clock: Clock,
  ) {}

  async create(
    patientId: string,
    input: CreateAppointmentInput,
  ): Promise<Appointment> {
    const doctor = await this.doctors.get(input.doctorId);
    this.assertValidStart(input.startAt);
    if (await this.isSlotTaken(doctor.id, input.startAt)) {
      throw new ConflictException('Giờ này đã có người đặt');
    }

    const appointment: Appointment = {
      id: randomUUID(),
      patientId,
      doctorId: doctor.id,
      startAt: input.startAt,
      status: 'BOOKED',
      note: input.note ?? null,
      createdAt: this.clock.now(),
    };
    await this.appointments.save(appointment);
    return appointment;
  }

  async listMine(
    patientId: string,
    page: number,
    pageSize: number,
  ): Promise<{ items: Appointment[]; total: number }> {
    const appointments = await this.appointments.findByPatient(patientId);
    appointments.sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
    const start = (page - 1) * pageSize;
    return {
      items: appointments.slice(start, start + pageSize),
      total: appointments.length,
    };
  }

  private assertValidStart(startAt: Date): void {
    if (startAt <= this.clock.now()) {
      throw new BadRequestException('Giờ khám phải ở tương lai');
    }
    if (startAt.getTime() % (SLOT_MINUTES * 60 * 1000) !== 0) {
      throw new BadRequestException('Giờ khám phải bắt đầu ở phút 00 hoặc 30');
    }
  }

  private async isSlotTaken(doctorId: string, startAt: Date): Promise<boolean> {
    const appointments = await this.appointments.findByDoctor(doctorId);
    return appointments.some((a) => a.startAt.getTime() === startAt.getTime());
  }
}
