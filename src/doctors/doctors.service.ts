import { Injectable, NotFoundException } from '@nestjs/common';
import type { Doctor } from './doctor.js';
import { DoctorsRepository } from './doctors.repository.js';

function toSearchText(text: string): string {
  return text.toLowerCase();
}

@Injectable()
export class DoctorsService {
  constructor(private readonly doctors: DoctorsRepository) {}

  async list(keyword = ''): Promise<Doctor[]> {
    const doctors = await this.doctors.findAll();
    const search = toSearchText(keyword);
    return doctors
      .filter(
        (d) =>
          toSearchText(d.fullName).includes(search) ||
          toSearchText(d.specialty).includes(search),
      )
      .sort((a, b) => a.fullName.localeCompare(b.fullName, 'vi'));
  }

  async get(id: string): Promise<Doctor> {
    const doctor = await this.doctors.findById(id);
    if (!doctor) {
      throw new NotFoundException('Không tìm thấy bác sĩ');
    }
    return doctor;
  }
}
