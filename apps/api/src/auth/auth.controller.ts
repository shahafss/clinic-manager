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
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { createZodDto } from 'nestjs-zod';

import { AuthService } from './auth.service';
import { CurrentUser, type JwtPayload } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

import type { CookieOptions, Request, Response } from 'express';

const REFRESH_COOKIE = 'refresh_token';
const IS_LOGGED_IN_COOKIE = 'is_logged_in';
const COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

class SignupDto extends createZodDto(auth.SignupRequest) {}
class LoginDto extends createZodDto(auth.LoginRequest) {}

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
// Express's clearCookie merges these options *after* its own
// `expires: new Date(1)`, and res.cookie then recomputes `expires` from any
// `maxAge` present, pushing it into the future. Including maxAge therefore
// RE-SETS the cookie instead of clearing it (the sign-out "zombie cookie"
// bug). Browsers only match a deletion when path/domain/secure/sameSite match
// exactly, so every other attribute is kept identical to the set options.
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
  // Strict: 3 signups/min per IP. Overrides the single 'default' throttler.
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
  // Strict: 5 logins/min per IP. Overrides the single 'default' throttler.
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
  // Higher limit: memory-only access tokens (ADR-0001) force a /auth/refresh on
  // every hard navigation/F5, so 60/min absorbs human reload bursts while still
  // stopping runaway scripts. Overrides the single 'default' throttler.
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
}
