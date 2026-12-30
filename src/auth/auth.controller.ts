import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { validate } from '../common/validate.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { CurrentToken } from './current-user.decorator.js';
import { PasswordResetService } from './password-reset.service.js';

const loginSchema = z.object({
  email: z.email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

const forgotSchema = z.object({ email: z.email('Email không hợp lệ') });

const resetSchema = z.object({
  code: z.string().min(1, 'Vui lòng nhập mã'),
  password: z.string().min(8, 'Mật khẩu có ít nhất 8 ký tự'),
});

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly passwordReset: PasswordResetService,
  ) {}

  @Post('forgot-password')
  @HttpCode(204)
  forgotPassword(@Body() body: unknown) {
    return this.passwordReset.request(validate(forgotSchema, body).email);
  }

  @Post('reset-password')
  @HttpCode(204)
  resetPassword(@Body() body: unknown) {
    const { code, password } = validate(resetSchema, body);
    return this.passwordReset.reset(code, password);
  }

  @Post('login')
  @HttpCode(200)
  login(@Body() body: unknown) {
    const { email, password } = validate(loginSchema, body);
    return this.auth.login(email, password);
  }

  @Post('logout')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  logout(@CurrentToken() token: string) {
    return this.auth.logout(token);
  }
}
