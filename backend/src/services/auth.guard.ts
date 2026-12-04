import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { SessionService } from './session.service.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly sessionService: SessionService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const request = context.switchToHttp().getRequest();

      // Read cookie using cookie-parser
      const sessionId = request.cookies?.['lensstudio_admin_session'];

      if (!sessionId) {
        throw new UnauthorizedException('Please login first');
      }

      // Validate session
      const admin = await this.sessionService.validateSession(sessionId);

      if (!admin) {
        throw new UnauthorizedException('Session expired. Please login again.');
      }

      request.admin = admin;
      request.sessionId = sessionId;

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      console.error('Authentication guard error:', error);

      throw new UnauthorizedException('Authentication failed');
    }
  }
}
