import { Injectable } from '@nestjs/common';
import type { Appointment } from './appointment.js';

@Injectable()
export class AppointmentsRepository {
  private readonly items = new Map<string, Appointment>();

  async findAll(): Promise<Appointment[]> {
    return structuredClone([...this.items.values()]);
  }

  async findById(id: string): Promise<Appointment | null> {
    return structuredClone(this.items.get(id)) ?? null;
  }

  async findByPatient(patientId: string): Promise<Appointment[]> {
    return (await this.findAll()).filter((a) => a.patientId === patientId);
  }

  async findByDoctor(doctorId: string): Promise<Appointment[]> {
    return (await this.findAll()).filter((a) => a.doctorId === doctorId);
  }

  async save(appointment: Appointment): Promise<void> {
    this.items.set(appointment.id, structuredClone(appointment));
  }
}
