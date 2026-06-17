import { auth } from '@clinic/shared';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { createZodDto } from 'nestjs-zod';

import { AuthService } from './auth.service';
import { CurrentUser, type JwtPayload } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

import type { GoogleProfile } from './auth.service';
import type { CookieOptions, Request, Response } from 'express';

const REFRESH_COOKIE = 'refresh_token';
const IS_LOGGED_IN_COOKIE = 'is_logged_in';
const COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

class SignupDto extends createZodDto(auth.SignupRequest) {}
class LoginDto extends createZodDto(auth.LoginRequest) {}
class ForgotPasswordDto extends createZodDto(auth.ForgotPasswordRequest) {}
class ResetPasswordDto extends createZodDto(auth.ResetPasswordRequest) {}

// Cookies are first-party: the browser talks only to the web origin, which
// proxies to this API via a Next.js rewrite (see docs/adr/0001). So 'lax' is
// sufficient and avoids third-party-cookie blocking that 'none' is subject to.
function cookieOptions(secure: boolean): CookieOptions {
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE_MS,
  };
}

// Non-httpOnly twin of the refresh cookie. JS-readable so the frontend can
// skip the /auth/refresh probe entirely when the user is not logged in.
function indicatorCookieOptions(secure: boolean): CookieOptions {
  return {
    httpOnly: false,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE_MS,
  };
}

// Options for res.clearCookie — identical to the set options EXCEPT maxAge.
function clearCookieOptions(secure: boolean): CookieOptions {
  const { maxAge: _maxAge, ...rest } = cookieOptions(secure);
  return rest;
}

function clearIndicatorCookieOptions(secure: boolean): CookieOptions {
  const { maxAge: _maxAge, ...rest } = indicatorCookieOptions(secure);
  return rest;
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 3 } })
  async signup(
    @Body() dto: SignupDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<auth.AuthSuccess> {
    const secure = process.env.NODE_ENV === 'production';
    const { authSuccess, refreshToken } = await this.authService.signup(dto);
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(secure));
    res.cookie(IS_LOGGED_IN_COOKIE, 'true', indicatorCookieOptions(secure));
    return authSuccess;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<auth.AuthSuccess> {
    const secure = process.env.NODE_ENV === 'production';
    const { authSuccess, refreshToken } = await this.authService.login(dto);
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(secure));
    res.cookie(IS_LOGGED_IN_COOKIE, 'true', indicatorCookieOptions(secure));
    return authSuccess;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 60 } })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<auth.AuthSuccess> {
    const token = (req.cookies as Record<string, string>)[REFRESH_COOKIE];
    if (!token) {
      const secure = process.env.NODE_ENV === 'production';
      res.clearCookie(REFRESH_COOKIE, clearCookieOptions(secure));
      res.clearCookie(IS_LOGGED_IN_COOKIE, clearIndicatorCookieOptions(secure));
      throw new UnauthorizedException('No refresh token');
    }
    const secure = process.env.NODE_ENV === 'production';
    const { authSuccess, refreshToken } = await this.authService.refresh(token);
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(secure));
    res.cookie(IS_LOGGED_IN_COOKIE, 'true', indicatorCookieOptions(secure));
    return authSuccess;
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Public()
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    const token = (req.cookies as Record<string, string>)[REFRESH_COOKIE];
    if (token) await this.authService.logout(token);
    const secure = process.env.NODE_ENV === 'production';
    res.clearCookie(REFRESH_COOKIE, clearCookieOptions(secure));
    res.clearCookie(IS_LOGGED_IN_COOKIE, clearIndicatorCookieOptions(secure));
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Authenticated user profile' })
  async me(@CurrentUser() user: JwtPayload): Promise<auth.AuthSuccess['user']> {
    return this.authService.getMe(user.sub);
  }

  // ─── Password reset ──────────────────────────────────────────────────────

  @Post('forgot-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<void> {
    await this.authService.requestPasswordReset(dto.email);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<void> {
    await this.authService.resetPassword(dto.token, dto.password);
  }

  // ─── Google OAuth ────────────────────────────────────────────────────────

  @Get('google')
  @Public()
  @UseGuards(AuthGuard('google'))
  googleAuth(): void {
    // Passport redirects to Google — no body needed.
  }

  @Get('google/callback')
  @Public()
  @UseGuards(AuthGuard('google'))
  async googleCallback(
    @Req() req: Request & { user: GoogleProfile },
    @Res() res: Response,
  ): Promise<void> {
    const secure = process.env.NODE_ENV === 'production';
    const webAppUrl = process.env.WEB_APP_URL ?? 'http://localhost:3000';

    try {
      const { refreshToken } = await this.authService.loginWithGoogle(req.user);
      res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(secure));
      res.cookie(IS_LOGGED_IN_COOKIE, 'true', indicatorCookieOptions(secure));
      res.redirect(`${webAppUrl}/dashboard`);
    } catch {
      res.redirect(`${webAppUrl}/login?error=oauth`);
    }
  }
}
