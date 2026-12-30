import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Clock } from '../common/clock.js';
import type { User } from '../users/user.js';
import { DoctorsService } from './doctors.service.js';

const FREE_UNDER_AGE = 6;

@Controller('doctors/:doctorId/fee')
@UseGuards(AuthGuard)
export class FeesController {
  constructor(
    private readonly doctors: DoctorsService,
    private readonly clock: Clock,
  ) {}

  @Get()
  async getFee(
    @CurrentUser() patient: User,
    @Param('doctorId') doctorId: string,
  ): Promise<{ fee: number }> {
    const doctor = await this.doctors.get(doctorId);
    const isFree =
      patient.birthDate !== null &&
      this.getAge(patient.birthDate) < FREE_UNDER_AGE;
    return { fee: isFree ? 0 : doctor.fee };
  }

  private getAge(birthDate: string): number {
    const birthYear = Number(birthDate.slice(0, 4));
    return this.clock.now().getFullYear() - birthYear;
  }
}
