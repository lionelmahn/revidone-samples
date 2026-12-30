import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  toPublicUser,
  type PublicUser,
  type User,
  type UserRole,
} from '../users/user.js';
import { UsersRepository } from '../users/users.repository.js';
import { hashPassword, verifyPassword } from './password.js';
import { SessionsRepository } from './sessions.repository.js';

export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly sessions: SessionsRepository,
  ) {}

  async register(input: RegisterInput): Promise<PublicUser> {
    // Băm trước vì mất thời gian, để hai yêu cầu cùng lúc không tạo trùng email
    const passwordHash = await hashPassword(input.password);
    if (await this.users.findByEmail(input.email)) {
      throw new ConflictException('Email này đã được đăng ký');
    }
    const user: User = {
      id: randomUUID(),
      email: input.email.toLowerCase(),
      passwordHash,
      fullName: input.fullName,
      phone: null,
      birthDate: null,
      role: input.role,
    };
    await this.users.save(user);
    return toPublicUser(user);
  }

  async login(email: string, password: string): Promise<{ token: string }> {
    const user = await this.users.findByEmail(email);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }
    return { token: await this.sessions.create(user.id) };
  }

  async logout(token: string): Promise<void> {
    await this.sessions.revoke(token);
  }
}
