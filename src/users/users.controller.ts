import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { toPublicUser, type User } from './user.js';

@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
  @Get('me')
  getMe(@CurrentUser() user: User) {
    return toPublicUser(user);
  }
}
