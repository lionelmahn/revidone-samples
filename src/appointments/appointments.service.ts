import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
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

  async listMine(patientId: string): Promise<Appointment[]> {
    const appointments = await this.appointments.findByPatient(patientId);
    return appointments.sort(
      (a, b) => a.startAt.getTime() - b.startAt.getTime(),
    );
  }

  async markDone(doctorUserId: string, id: string): Promise<Appointment> {
    const appointment = await this.appointments.findById(id);
    if (!appointment) {
      throw new NotFoundException('Không tìm thấy lịch khám');
    }
    const doctor = await this.doctors.get(appointment.doctorId);
    if (doctor.userId !== doctorUserId) {
      throw new ForbiddenException('Đây không phải lịch khám của bạn');
    }
    if (appointment.status === 'DONE') {
      throw new ConflictException('Lịch khám này đã được đánh dấu');
    }
    if (appointment.startAt > this.clock.now()) {
      throw new BadRequestException('Chưa tới giờ khám');
    }

    const done: Appointment = { ...appointment, status: 'DONE' };
    await this.appointments.save(done);
    return done;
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
