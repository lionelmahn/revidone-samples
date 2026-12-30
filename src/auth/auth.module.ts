import { forwardRef, Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { PasswordResetService } from './password-reset.service.js';
import { RolesGuard } from './roles.guard.js';
import { SessionsRepository } from './sessions.repository.js';

@Module({
  imports: [forwardRef(() => UsersModule), NotificationsModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    AuthGuard,
    PasswordResetService,
    RolesGuard,
    SessionsRepository,
  ],
  exports: [AuthGuard, RolesGuard, SessionsRepository, UsersModule],
})
export class AuthModule {}
