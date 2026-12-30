import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable } from '@nestjs/common';
import type { Doctor } from './doctor.js';
import { DoctorsRepository } from './doctors.repository.js';

@Injectable()
export class DoctorsImportService {
  constructor(private readonly doctors: DoctorsRepository) {}

  async importCsv(csv: string): Promise<{ imported: number }> {
    const rows = csv.trim().split(/\r?\n/).slice(1);
    for (const row of rows) {
      try {
        await this.doctors.save(this.parseRow(row));
      } catch {
        continue;
      }
    }
    return { imported: rows.length };
  }

  private parseRow(row: string): Doctor {
    const [fullName, specialty, fee] = row.split(',').map((v) => v.trim());
    if (!fullName || !specialty || !/^[1-9]\d*$/.test(fee ?? '')) {
      throw new BadRequestException(`Dòng không hợp lệ: ${row}`);
    }
    return {
      id: randomUUID(),
      userId: null,
      fullName,
      specialty,
      fee: Number(fee),
    };
  }
}
