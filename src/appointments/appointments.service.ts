import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Clock } from '../common/clock.js';
import { DoctorsService } from '../doctors/doctors.service.js';
import { SLOT_MINUTES, type Appointment } from './appointment.js';
import { AppointmentsRepository } from './appointments.repository.js';

const MIN_HOURS_BEFORE_CANCEL = 2;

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

  async cancel(
    patientId: string,
    id: string,
    reason: string,
  ): Promise<Appointment> {
    const appointment = await this.appointments.findById(id);
    if (!appointment || appointment.patientId !== patientId) {
      throw new NotFoundException('Không tìm thấy lịch khám');
    }
    if (appointment.status !== 'BOOKED') {
      throw new ConflictException('Lịch khám này không hủy được nữa');
    }
    const timeLeft = appointment.startAt.getTime() - this.clock.now().getTime();
    if (timeLeft < MIN_HOURS_BEFORE_CANCEL * 60 * 60 * 1000) {
      throw new BadRequestException('Chỉ hủy được trước giờ khám 2 tiếng');
    }

    const cancelled: Appointment = {
      ...appointment,
      status: 'CANCELLED',
      cancelReason: reason,
    };
    await this.appointments.save(cancelled);
    return cancelled;
  }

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
