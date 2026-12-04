import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';

import type { Request, Response } from 'express';

import { AuthService } from '../services/auth.service.js';
import { AuthGuard } from '../services/auth.guard.js';
import { LoginDto } from '../dto/login/login.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // ================================
  // ADMIN LOGIN
  // ================================

  @Post('login')
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(
      body.email,
      body.password,
      body.rememberMe,
    );

    // Create HTTP-only session cookie
    response.cookie('lensstudio_admin_session', result.sessionId, {
      httpOnly: true,

      secure: process.env.NODE_ENV === 'production',

      sameSite: 'lax',

      path: '/',

      maxAge: body.rememberMe ? 7 * 24 * 60 * 60 * 1000 : 2 * 60 * 1000,
    });

    return {
      success: true,
      message: 'Login successful',
      admin: result.admin,
    };
  }

  // ================================
  // GET CURRENT LOGGED-IN ADMIN
  // ================================

  @Get('me')
  @UseGuards(AuthGuard)
  getCurrentAdmin(@Req() request: Request) {
    return {
      success: true,
      authenticated: true,
      admin: (request as any).admin,
    };
  }

  // ================================
  // ADMIN LOGOUT
  // ================================

  @Post('logout')
  @UseGuards(AuthGuard)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const sessionId = (request as any).sessionId;

    // Invalidate backend session
    await this.authService.logout(sessionId);

    // Remove browser cookie
    response.clearCookie('lensstudio_admin_session', {
      httpOnly: true,

      secure: process.env.NODE_ENV === 'production',

      sameSite: 'lax',

      path: '/',
    });

    return {
      success: true,
      message: 'Logout successful',
    };
  }
}
