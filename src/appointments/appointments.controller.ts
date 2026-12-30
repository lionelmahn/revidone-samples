import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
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

const pageSchema = z.object({
  page: z.coerce.number().int().min(1, 'Số trang bắt đầu từ 1').default(1),
  pageSize: z.coerce.number().int().min(1).default(10),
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
  listMine(@CurrentUser() user: User, @Query() query: unknown) {
    const { page, pageSize } = validate(pageSchema, query);
    return this.appointments.listMine(user.id, page, pageSize);
  }
}
