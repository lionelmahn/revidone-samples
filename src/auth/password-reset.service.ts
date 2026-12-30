import { createHash, randomBytes } from 'node:crypto';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Clock } from '../common/clock.js';
import { Mailer } from '../notifications/mailer.js';
import { UsersRepository } from '../users/users.repository.js';
import { hashPassword } from './password.js';
import { SessionsRepository } from './sessions.repository.js';

const RESET_MINUTES = 30;

@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);
  private readonly requests = new Map<
    string,
    { userId: string; expiresAt: Date }
  >();

  constructor(
    private readonly users: UsersRepository,
    private readonly sessions: SessionsRepository,
    private readonly mailer: Mailer,
    private readonly clock: Clock,
  ) {}

  async request(email: string): Promise<void> {
    const user = await this.users.findByEmail(email);
    if (!user) {
      return;
    }
    this.removeOldCodes(user.id);
    const code = randomBytes(32).toString('hex');
    const expiresAt = new Date(
      this.clock.now().getTime() + RESET_MINUTES * 60 * 1000,
    );
    this.requests.set(this.hash(code), { userId: user.id, expiresAt });
    try {
      await this.mailer.send(
        user.email,
        'Đặt lại mật khẩu',
        `Mã đặt lại mật khẩu của bạn: ${code}`,
      );
    } catch (error) {
      // Không báo ra ngoài, nếu không sẽ lộ email này có tài khoản
      this.logger.error('Không gửi được email đặt lại mật khẩu', error);
    }
  }

  async reset(code: string, newPassword: string): Promise<void> {
    const request = this.requests.get(this.hash(code));
    if (!request || request.expiresAt <= this.clock.now()) {
      throw new BadRequestException('Mã không đúng hoặc đã hết hạn');
    }
    const user = await this.users.findById(request.userId);
    if (!user) {
      throw new BadRequestException('Mã không đúng hoặc đã hết hạn');
    }
    user.passwordHash = await hashPassword(newPassword);
    await this.users.save(user);
    await this.sessions.revokeAll(user.id);
  }

  /** Mỗi người chỉ có một mã đang chờ, xin mã mới thì mã cũ hết dùng được */
  private removeOldCodes(userId: string): void {
    for (const [key, request] of this.requests) {
      if (request.userId === userId) {
        this.requests.delete(key);
      }
    }
  }

  private hash(code: string): string {
    return createHash('sha256').update(code).digest('hex');
  }
}
