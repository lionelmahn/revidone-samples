import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import type { User } from '../users/user.js';
import { UsersRepository } from '../users/users.repository.js';
import { SessionsRepository } from './sessions.repository.js';

export interface AuthenticatedRequest extends Request {
  user: User;
  token: string;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly sessions: SessionsRepository,
    private readonly users: UsersRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = request.headers.authorization?.replace(/^Bearer /, '');
    const userId = token ? await this.sessions.findUserId(token) : null;
    const user = userId ? await this.users.findById(userId) : null;
    if (!token || !user) {
      throw new UnauthorizedException('Bạn cần đăng nhập');
    }
    request.user = user;
    request.token = token;
    return true;
  }
}
