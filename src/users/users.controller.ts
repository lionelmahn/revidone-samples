import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Roles, RolesGuard } from '../auth/roles.guard.js';
import { validate } from '../common/validate.js';
import { toPublicUser, type User } from './user.js';
import { UsersRepository } from './users.repository.js';

const searchSchema = z.object({ email: z.string().trim().default('') });

@Controller('users')
@UseGuards(AuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly users: UsersRepository) {}

  @Get()
  @Roles('ADMIN')
  async search(@Query() query: unknown) {
    const email = validate(searchSchema, query).email.toLowerCase();
    const users = await this.users.findAll();
    return users
      .filter((user) => user.email.includes(email))
      .sort((a, b) => a.email.localeCompare(b.email));
  }

  @Get('me')
  getMe(@CurrentUser() user: User) {
    return toPublicUser(user);
  }
}
