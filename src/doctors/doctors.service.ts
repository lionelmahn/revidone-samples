import { Injectable, NotFoundException } from '@nestjs/common';
import type { Doctor } from './doctor.js';
import { DoctorsRepository } from './doctors.repository.js';

@Injectable()
export class DoctorsService {
  constructor(private readonly doctors: DoctorsRepository) {}

  async list(): Promise<Doctor[]> {
    const doctors = await this.doctors.findAll();
    return doctors.sort((a, b) => a.fullName.localeCompare(b.fullName, 'vi'));
  }

  async get(id: string): Promise<Doctor> {
    const doctor = await this.doctors.findById(id);
    if (!doctor) {
      throw new NotFoundException('Không tìm thấy bác sĩ');
    }
    return doctor;
  }
}
