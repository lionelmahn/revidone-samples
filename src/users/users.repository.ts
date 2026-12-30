import { Injectable } from '@nestjs/common';
import type { User } from './user.js';

@Injectable()
export class UsersRepository {
  private readonly items = new Map<string, User>();

  async findAll(): Promise<User[]> {
    return structuredClone([...this.items.values()]);
  }

  async findById(id: string): Promise<User | null> {
    return structuredClone(this.items.get(id)) ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const users = await this.findAll();
    return users.find((u) => u.email === email.toLowerCase()) ?? null;
  }

  async save(user: User): Promise<void> {
    this.items.set(user.id, structuredClone(user));
  }
}
