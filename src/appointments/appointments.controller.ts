import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Roles, RolesGuard } from '../auth/roles.guard.js';
import { validate } from '../common/validate.js';
import type { User } from '../users/user.js';
import { AppointmentsService } from './appointments.service.js';
import { ConfirmationsService } from './confirmations.service.js';

const createSchema = z.object({
  doctorId: z.uuid('Mã bác sĩ không hợp lệ'),
  startAt: z.iso
    .datetime({ offset: true, error: 'Giờ khám không hợp lệ' })
    .transform((value) => new Date(value)),
  note: z.string().max(500, 'Ghi chú tối đa 500 ký tự').optional(),
});

@Controller('appointments')
@UseGuards(AuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(
    private readonly appointments: AppointmentsService,
    private readonly confirmations: ConfirmationsService,
  ) {}

  @Post()
  @Roles('PATIENT')
  async create(@CurrentUser() user: User, @Body() body: unknown) {
    const appointment = await this.appointments.create(
      user.id,
      validate(createSchema, body),
    );
    await this.confirmations.send(user, appointment);
    return appointment;
  }

  @Get('mine')
  @Roles('PATIENT')
  listMine(@CurrentUser() user: User) {
    return this.appointments.listMine(user.id);
  }
}
