import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles, RolesGuard } from '../auth/roles.guard.js';
import { AppointmentsRepository } from './appointments.repository.js';

@Controller('stats')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class StatsController {
  constructor(private readonly appointments: AppointmentsRepository) {}

  @Get('appointments-by-day')
  async countByDay(): Promise<{ date: string; total: number }[]> {
    const totals = new Map<string, number>();
    for (const { startAt } of await this.appointments.findAll()) {
      const date = startAt.toISOString().slice(0, 10);
      totals.set(date, (totals.get(date) ?? 0) + 1);
    }
    return [...totals]
      .map(([date, total]) => ({ date, total }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
}
