import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersRepository } from '../users/users.repository.js';
import { LoginAttempts } from './login-attempts.js';
import { verifyPassword } from './password.js';
import { SessionsRepository } from './sessions.repository.js';

/** Dùng chung một câu để không lộ email nào đã đăng ký hay đang bị khóa */
const LOGIN_FAILED =
  'Email hoặc mật khẩu không đúng, hoặc đăng nhập đang tạm khóa';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly sessions: SessionsRepository,
    private readonly attempts: LoginAttempts,
  ) {}

  async login(email: string, password: string): Promise<{ token: string }> {
    const user = await this.users.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException(LOGIN_FAILED);
    }
    const isCorrect = await verifyPassword(password, user.passwordHash);
    // Kiểm tra khóa sau khi so mật khẩu, để các lần thử gửi cùng lúc không lọt qua
    if (this.attempts.isLocked(user.id)) {
      throw new UnauthorizedException(LOGIN_FAILED);
    }
    if (!isCorrect) {
      this.attempts.recordFailure(user.id);
      throw new UnauthorizedException(LOGIN_FAILED);
    }
    this.attempts.reset(user.id);
    return { token: await this.sessions.create(user.id) };
  }

  async logout(token: string): Promise<void> {
    await this.sessions.revoke(token);
  }
}
