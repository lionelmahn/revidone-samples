import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { validate } from '../common/validate.js';
import { toPublicUser, type User } from './user.js';
import { UsersRepository } from './users.repository.js';

const updateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập họ tên')
    .max(100)
    .optional(),
  phone: z
    .string()
    .regex(/^0\d{8,10}$/, 'Số điện thoại không hợp lệ')
    .optional(),
});

@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly users: UsersRepository) {}

  @Get('me')
  getMe(@CurrentUser() user: User) {
    return toPublicUser(user);
  }

  @Patch('me')
  async updateMe(@CurrentUser() user: User, @Body() body: unknown) {
    const changes = validate(updateSchema, body);
    const updated: User = {
      ...user,
      fullName: changes.fullName ?? user.fullName,
      phone: changes.phone ?? user.phone,
    };
    await this.users.save(updated);
    return toPublicUser(updated);
  }
}
