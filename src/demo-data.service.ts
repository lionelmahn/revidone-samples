import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { hashPassword } from './auth/password.js';
import { DoctorsRepository } from './doctors/doctors.repository.js';
import type { UserRole } from './users/user.js';
import { UsersRepository } from './users/users.repository.js';

/** Dữ liệu mẫu để chạy thử trên máy, mật khẩu chung là "matkhau123" */
@Injectable()
export class DemoDataService {
  constructor(
    private readonly users: UsersRepository,
    private readonly doctors: DoctorsRepository,
  ) {}

  async load(): Promise<void> {
    await this.addUser('admin@book.test', 'Hoa', 'ADMIN');
    await this.addUser('benhnhan@book.test', 'Tuấn', 'PATIENT');
    const doctorUserId = await this.addUser('bacsi@book.test', 'Lan', 'DOCTOR');
    await this.doctors.save({
      id: randomUUID(),
      userId: doctorUserId,
      fullName: 'Nguyễn Thị Lan',
      specialty: 'Nội tổng quát',
      fee: 200_000,
    });
  }

  private async addUser(
    email: string,
    fullName: string,
    role: UserRole,
  ): Promise<string> {
    const id = randomUUID();
    await this.users.save({
      id,
      email,
      fullName,
      role,
      passwordHash: await hashPassword('matkhau123'),
      phone: null,
      birthDate: null,
    });
    return id;
  }
}
