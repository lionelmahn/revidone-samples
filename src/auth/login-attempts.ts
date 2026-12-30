import { Injectable } from '@nestjs/common';
import { Clock } from '../common/clock.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

interface Attempts {
  failed: number;
  lockedUntil: Date | null;
}

@Injectable()
export class LoginAttempts {
  private readonly items = new Map<string, Attempts>();

  constructor(private readonly clock: Clock) {}

  isLocked(userId: string): boolean {
    const lockedUntil = this.items.get(userId)?.lockedUntil;
    return !!lockedUntil && lockedUntil > this.clock.now();
  }

  recordFailure(userId: string): void {
    if (this.isLocked(userId)) {
      return;
    }
    const failed = (this.items.get(userId)?.failed ?? 0) + 1;
    if (failed > MAX_FAILED_ATTEMPTS) {
      const lockedUntil = new Date(
        this.clock.now().getTime() + LOCK_MINUTES * 60 * 1000,
      );
      this.items.set(userId, { failed: 0, lockedUntil });
      return;
    }
    this.items.set(userId, { failed, lockedUntil: null });
  }

  reset(userId: string): void {
    this.items.delete(userId);
  }
}
