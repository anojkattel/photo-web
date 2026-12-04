import { Module } from '@nestjs/common';
import { AuthController } from '../controller/auth.controller.js';
import { AuthService } from '../services/auth.service.js';
import { SessionService } from '../services/session.service.js';
import { AuthGuard } from '../services/auth.guard.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, SessionService, AuthGuard],
  exports: [AuthGuard, AuthService, SessionService],
})
export class AuthModule {}
