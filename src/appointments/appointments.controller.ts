import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Roles, RolesGuard } from '../auth/roles.guard.js';
import { validate } from '../common/validate.js';
import type { User } from '../users/user.js';
import { AppointmentsService } from './appointments.service.js';

const createSchema = z.object({
  doctorId: z.uuid('Mã bác sĩ không hợp lệ'),
  startAt: z.iso
    .datetime({ offset: true, error: 'Giờ khám không hợp lệ' })
    .transform((value) => new Date(value)),
  note: z.string().max(500, 'Ghi chú tối đa 500 ký tự').optional(),
});

const cancelSchema = z.object({
  reason: z
    .string({ error: 'Vui lòng ghi lý do hủy' })
    .trim()
    .min(1, 'Vui lòng ghi lý do hủy')
    .max(500, 'Lý do tối đa 500 ký tự'),
});

@Controller('appointments')
@UseGuards(AuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}

  @Post()
  @Roles('PATIENT')
  create(@CurrentUser() user: User, @Body() body: unknown) {
    return this.appointments.create(user.id, validate(createSchema, body));
  }

  @Get('mine')
  @Roles('PATIENT')
  listMine(@CurrentUser() user: User) {
    return this.appointments.listMine(user.id);
  }

  @Patch(':id/cancel')
  @Roles('PATIENT')
  cancel(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const { reason } = validate(cancelSchema, body);
    return this.appointments.cancel(user.id, id, reason);
  }
}
