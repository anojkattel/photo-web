import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { join } from 'path';
import { SessionService } from './session.service.js';
import { promises as fs } from 'fs';
import { Admin } from '../model/admin.interfac.js';
import bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  private readonly adminFile = join(process.cwd(), 'data', 'admin.json');

  constructor(private readonly sessionService: SessionService) {}
  private async getAdmins(): Promise<Admin[]> {
    const data = await fs.readFile(this.adminFile, 'utf8');
    return JSON.parse(data) as Admin[];
  }

  async login(email: string, password: string, rememberMe: boolean) {
    const admins: Admin[] = await this.getAdmins();
    const admin: Admin | undefined = admins.find(
      (item) => item.email.toLowerCase() === email.toLowerCase(),
    );
    if (!admin) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    if (!admin.isActive) {
      throw new ForbiddenException('This admin account is disabled');
    }
    const passwordMatched = await bcrypt.compare(password, admin.passwordHash);

    if (!passwordMatched) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const sessionId = await this.sessionService.createSession(
      admin.id,
      rememberMe,
    );

    return {
      sessionId,
      admin,
    };
  }

  async validateAdmin(sessionId: string) {
    const admin: Admin | undefined = await this.getAdminById(sessionId);
    if (!admin || !admin.isActive) {
      await this.sessionService.deleteSession(sessionId);
      return null;
    }
    return admin;
  }
  async getAdminById(adminId: string) {
    const admins: Admin[] = await this.getAdmins();
    const admin: Admin | undefined = admins.find((item) => item.id === adminId);
    return admin;
  }

  async logout(sessionId: string) {
    await this.sessionService.deleteSession(sessionId);
    return {
      message: 'Logged out succssfully',
    };
  }
}
