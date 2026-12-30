import { Injectable } from '@nestjs/common';
import type { Doctor } from './doctor.js';

@Injectable()
export class DoctorsRepository {
  private readonly items = new Map<string, Doctor>();

  async findAll(): Promise<Doctor[]> {
    return structuredClone([...this.items.values()]);
  }

  async findById(id: string): Promise<Doctor | null> {
    return structuredClone(this.items.get(id)) ?? null;
  }

  async save(doctor: Doctor): Promise<void> {
    this.items.set(doctor.id, structuredClone(doctor));
  }
}
