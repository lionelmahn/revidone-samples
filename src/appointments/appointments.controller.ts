import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Roles, RolesGuard } from '../auth/roles.guard.js';
import { validate } from '../common/validate.js';
import type { User } from '../users/user.js';
import { AppointmentsService } from './appointments.service.js';
import { RatingsService } from './ratings.service.js';

const createSchema = z.object({
  doctorId: z.uuid('Mã bác sĩ không hợp lệ'),
  startAt: z.iso
    .datetime({ offset: true, error: 'Giờ khám không hợp lệ' })
    .transform((value) => new Date(value)),
  note: z.string().max(500, 'Ghi chú tối đa 500 ký tự').optional(),
});

const ratingSchema = z.object({
  score: z
    .number({ error: 'Vui lòng chấm điểm' })
    .int('Điểm là số nguyên')
    .min(1, 'Điểm từ 1 đến 5')
    .max(5, 'Điểm từ 1 đến 5'),
  comment: z.string().trim().max(500, 'Nhận xét tối đa 500 ký tự').optional(),
});

@Controller('appointments')
@UseGuards(AuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(
    private readonly appointments: AppointmentsService,
    private readonly ratings: RatingsService,
  ) {}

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

  @Post(':id/rating')
  @Roles('PATIENT')
  rate(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const { score, comment } = validate(ratingSchema, body);
    return this.ratings.rate(user.id, id, score, comment);
  }
}
