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
import { createZodDto } from 'nestjs-zod';

import { AuthService } from './auth.service';
import { CurrentUser, type JwtPayload } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

import type { Request, Response } from 'express';

const REFRESH_COOKIE = 'refresh_token';
const COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

class SignupDto extends createZodDto(auth.SignupRequest) {}
class LoginDto extends createZodDto(auth.LoginRequest) {}

function cookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: COOKIE_MAX_AGE_MS,
  };
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @Public()
  async signup(
    @Body() dto: SignupDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<auth.AuthSuccess> {
    const { authSuccess, refreshToken } = await this.authService.signup(dto);
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(process.env.COOKIE_SECURE === 'true'));
    return authSuccess;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Public()
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<auth.AuthSuccess> {
    const { authSuccess, refreshToken } = await this.authService.login(dto);
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(process.env.COOKIE_SECURE === 'true'));
    return authSuccess;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Public()
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<auth.AuthSuccess> {
    const token = (req.cookies as Record<string, string>)[REFRESH_COOKIE];
    if (!token) {
      res.clearCookie(REFRESH_COOKIE);
      throw new UnauthorizedException('No refresh token');
    }
    const { authSuccess, refreshToken } = await this.authService.refresh(token);
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions(process.env.COOKIE_SECURE === 'true'));
    return authSuccess;
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Public()
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    const token = (req.cookies as Record<string, string>)[REFRESH_COOKIE];
    if (token) await this.authService.logout(token);
    res.clearCookie(REFRESH_COOKIE);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOkResponse({ description: 'Authenticated user profile' })
  async me(@CurrentUser() user: JwtPayload): Promise<auth.AuthSuccess['user']> {
    return this.authService.getMe(user.sub);
  }
}
