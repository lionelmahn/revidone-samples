import { Injectable } from '@nestjs/common';
import { Clock } from '../common/clock.js';
import { DoctorsService } from '../doctors/doctors.service.js';
import { SLOT_MINUTES } from './appointment.js';
import { AppointmentsRepository } from './appointments.repository.js';

const OPENING_TIME = '08:00:00+07:00';
const CLOSING_TIME = '17:00:00+07:00';

@Injectable()
export class FreeSlotsService {
  constructor(
    private readonly appointments: AppointmentsRepository,
    private readonly doctors: DoctorsService,
    private readonly clock: Clock,
  ) {}

  /** date dạng YYYY-MM-DD theo giờ Việt Nam */
  async list(doctorId: string, date: string): Promise<Date[]> {
    const doctor = await this.doctors.get(doctorId);
    const booked = await this.appointments.findByDoctor(doctor.id);
    const bookedTimes = new Set(booked.map((a) => a.startAt.getTime()));

    const now = this.clock.now().getTime();
    const closing = new Date(`${date}T${CLOSING_TIME}`).getTime();
    const slotLength = SLOT_MINUTES * 60 * 1000;
    const slots: Date[] = [];
    let start = new Date(`${date}T${OPENING_TIME}`).getTime();
    while (start + slotLength < closing) {
      if (start > now && !bookedTimes.has(start)) {
        slots.push(new Date(start));
      }
      start += slotLength;
    }
    return slots;
  }
}
