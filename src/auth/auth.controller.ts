import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { validate } from '../common/validate.js';
import type { User } from '../users/user.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { CurrentToken, CurrentUser } from './current-user.decorator.js';

const loginSchema = z.object({
  email: z.email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
  newPassword: z.string().min(8, 'Mật khẩu mới có ít nhất 8 ký tự'),
});

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  login(@Body() body: unknown) {
    const { email, password } = validate(loginSchema, body);
    return this.auth.login(email, password);
  }

  @Post('change-password')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  changePassword(
    @CurrentUser() user: User,
    @CurrentToken() token: string,
    @Body() body: unknown,
  ) {
    const input = validate(changePasswordSchema, body);
    return this.auth.changePassword(
      user,
      token,
      input.currentPassword,
      input.newPassword,
    );
  }

  @Post('logout')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  logout(@CurrentToken() token: string) {
    return this.auth.logout(token);
  }
}
