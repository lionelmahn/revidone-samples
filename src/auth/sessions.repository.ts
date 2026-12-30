import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Clock } from '../common/clock.js';

const SESSION_HOURS = 8;

interface Session {
  userId: string;
  expiresAt: Date;
}

@Injectable()
export class SessionsRepository {
  private readonly items = new Map<string, Session>();

  constructor(private readonly clock: Clock) {}

  async create(userId: string): Promise<string> {
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(
      this.clock.now().getTime() + SESSION_HOURS * 60 * 60 * 1000,
    );
    this.items.set(this.hash(token), { userId, expiresAt });
    return token;
  }

  async findUserId(token: string): Promise<string | null> {
    const session = this.items.get(this.hash(token));
    if (!session || session.expiresAt <= this.clock.now()) {
      return null;
    }
    return session.userId;
  }

  async revoke(token: string): Promise<void> {
    this.items.delete(this.hash(token));
  }

  /** Đăng xuất mọi thiết bị của người dùng, trừ thiết bị đang dùng */
  async revokeOthers(userId: string, currentToken: string): Promise<void> {
    const currentKey = this.hash(currentToken);
    for (const [key, session] of this.items) {
      if (session.userId === userId && key !== currentKey) {
        this.items.delete(key);
      }
    }
  }

  private hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
