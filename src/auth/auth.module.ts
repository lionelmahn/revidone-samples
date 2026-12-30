import { forwardRef, Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { LoginAttempts } from './login-attempts.js';
import { RolesGuard } from './roles.guard.js';
import { SessionsRepository } from './sessions.repository.js';

@Module({
  imports: [forwardRef(() => UsersModule)],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthGuard,
    LoginAttempts,
    RolesGuard,
    SessionsRepository,
  ],
  exports: [AuthGuard, RolesGuard, SessionsRepository, UsersModule],
})
export class AuthModule {}
